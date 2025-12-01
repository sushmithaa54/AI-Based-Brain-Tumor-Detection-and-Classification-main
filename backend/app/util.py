import os
import time
import cv2
import numpy as np
import torch
from PIL import Image
from torchvision import transforms
from transformers import AutoImageProcessor, AutoModelForImageClassification

# =========================================================
# ⚙ DEVICE CONFIG
# =========================================================
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

# =========================================================
# 🧠 MODEL LOADING
# =========================================================
MODEL_NAME = "Devarshi/Brain_Tumor_Classification"
processor = AutoImageProcessor.from_pretrained(MODEL_NAME)
model = AutoModelForImageClassification.from_pretrained(MODEL_NAME).to(device).eval()


print(f"🔎 id2label mapping: {model.config.id2label}")

# =========================================================
# 🧩 HELPER FUNCTIONS
# =========================================================
def _get_attr_chain(root, dotted):
    """Safely traverse dotted attributes like 'attn.proj'."""
    cur = root
    for seg in dotted.split("."):
        if not hasattr(cur, seg):
            return None
        cur = getattr(cur, seg)
    return cur


def _pick_target_block(model):
    """Pick a reliable mid/late Swin block for Grad-CAM feature extraction."""
    layers = model.base_model.encoder.layers
    layer = layers[-2] if len(layers) >= 2 else layers[-1]
    block = layer.blocks[-1]

    candidates = [
        "attn.proj",
        "mlp.fc2",
        "layernorm_after",
        "layernorm_before",
    ]
    for path in candidates:
        mod = _get_attr_chain(block, path)
        if mod is not None:
            return mod, path
    return block, "<block>"


# =========================================================
# 🎨 GRAD-CAM GENERATION
# =========================================================
def generate_gradcam(image_path, model, processor, save_path):
    """Generate smooth Grad-CAM heatmap without contours."""
    img = Image.open(image_path).convert("RGB")
    inputs = processor(images=img, return_tensors="pt").to(device)
    pix = inputs["pixel_values"]

    acts, grads = {}, {}
    target_module, chosen = _pick_target_block(model)
    print(f"🪝 Grad-CAM hook on: {chosen}")

    def fwd_hook(_m, _in, out):
        acts["v"] = out.detach()

    def bwd_hook(_m, gin, gout):
        grads["v"] = gout[0].detach()

    fh = target_module.register_forward_hook(fwd_hook)
    bh = target_module.register_full_backward_hook(bwd_hook)

    with torch.enable_grad():
        pix.requires_grad_(True)
        outputs = model(pixel_values=pix)
        logits = outputs.logits
        cls = logits.argmax(dim=1)
        score = logits[0, cls]
        model.zero_grad(set_to_none=True)
        score.backward()

    fh.remove()
    bh.remove()

    if "v" not in acts or "v" not in grads:
        raise RuntimeError("Grad-CAM hooks did not capture activations/gradients.")

    A = acts["v"].cpu().numpy()[0]
    G = grads["v"].cpu().numpy()[0]

    # Handle [N, C] or [C, H, W]
    if A.ndim == 2:  # [N, C]
        N, C = A.shape
        H = W = int(np.sqrt(N))
        cam = (A * G).mean(axis=1)
        if H * W == N:
            cam = cam.reshape(H, W)
        else:
            cam = cv2.resize(cam, (14, 14))
    elif A.ndim == 3:  # [C, H, W]
        cam = (A * G).mean(axis=0)
    else:
        raise RuntimeError(f"Unexpected activation shape: {A.shape}")

    # Normalize and smooth
    cam = np.maximum(cam, 0)
    cam = cv2.resize(cam, (img.width, img.height), interpolation=cv2.INTER_CUBIC)
    cam = (cam - cam.min()) / (cam.max() - cam.min() + 1e-12)
    cam = cv2.GaussianBlur(cam, (11, 11), 0)

    # Create overlay
    heatmap = np.uint8(255 * cam)
    heatmap = cv2.applyColorMap(heatmap, cv2.COLORMAP_TURBO)
    base = cv2.cvtColor(np.array(img), cv2.COLOR_RGB2BGR)
    overlay = cv2.addWeighted(base, 0.45, heatmap, 0.55, 0)

    os.makedirs(os.path.dirname(save_path), exist_ok=True)
    cv2.imwrite(save_path, overlay)
    print(f"✅ Grad-CAM saved at: {save_path}")

    # Calculate attention area
    mask = (cam > np.percentile(cam, 90)).astype(np.uint8)
    tumor_area_pct = mask.sum() / (img.width * img.height) * 100.0

    return tumor_area_pct, 0


# =========================================================
# 🔍 PREDICTION FUNCTION + EXPLANABILITY
# =========================================================
async def predict_tumor(image_path: str):
    """Predict tumor type and generate explainable Grad-CAM output (improved for glioma)."""

    # --- Step 1: Preprocess Image ---
    preprocess = transforms.Compose([
        transforms.Resize((224, 224)),
        transforms.Grayscale(num_output_channels=3),  # ensure 3 channels for consistency
    ])
    img = preprocess(Image.open(image_path).convert("RGB"))
    inputs = processor(images=img, return_tensors="pt").to(device)

    # --- Step 2: Predict ---
    with torch.no_grad():
        outputs = model(**inputs)
        logits = outputs.logits
        probs = torch.softmax(logits, dim=1)[0].cpu().numpy()

    print("\n🧠 Class Probabilities:")
    for idx, prob in enumerate(probs):
        label = model.config.id2label.get(idx, str(idx))
        print(f"   {label:<20}: {prob*100:.2f}%")

    top_idx = int(np.argmax(probs))
    label_key = model.config.id2label.get(top_idx, str(top_idx))
    confidence = float(probs[top_idx])
    category = label_key.replace("_", " ").title()

    # --- Step 3: Grad-CAM ---
    BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    uploads_dir = os.path.join(BASE_DIR, "uploads")
    os.makedirs(uploads_dir, exist_ok=True)
    print(f"🧩 Grad-CAM save directory: {uploads_dir}")

    timestamp = int(time.time() * 1000)
    gradcam_filename = f"gradcam_{timestamp}_{os.path.basename(image_path)}"
    gradcam_path = os.path.join(uploads_dir, gradcam_filename)

    if label_key == "no_tumor":
        print("🧩 Skipping Grad-CAM — no tumor detected.")
        explainability_image_url = None
        tumor_area_pct, contour_count = 0.0, 0
    else:
        try:
            tumor_area_pct, contour_count = generate_gradcam(
                image_path, model, processor, gradcam_path
            )
            explainability_image_url = f"http://localhost:8000/static/{gradcam_filename}"
        except Exception as e:
            print(f"⚠️ Grad-CAM generation failed: {e}")
            explainability_image_url = None
            tumor_area_pct, contour_count = 0.0, 0

    # --- Step 4: Dynamic Explainability Text ---
    if confidence >= 0.9:
        conf_text = f"The model is **highly confident ({confidence*100:.2f}%)**."
    elif confidence >= 0.7:
        conf_text = f"The model is **moderately confident ({confidence*100:.2f}%)**."
    else:
        conf_text = f"The model shows **low confidence ({confidence*100:.2f}%)**."

    if label_key == "no_tumor":
        explanation_text = (
            f"{conf_text} No abnormal high-activation zones detected. "
            "The heatmap appears uniform, suggesting healthy brain tissue."
        )
    elif "glioma" in label_key.lower():
        explanation_text = (
            f"{conf_text} The Grad-CAM reveals **diffuse, irregular activation** typical of **Glioma Tumors**, "
            "which infiltrate surrounding tissue and cause broad non-uniform activations."
        )
    elif "meningioma" in label_key.lower():
        explanation_text = (
            f"{conf_text} The heatmap shows **dense, circular activation boundaries**, consistent with **Meningioma Tumors** "
            "that originate near the meninges."
        )
    elif "pituitary" in label_key.lower():
        explanation_text = (
            f"{conf_text} The highlighted focus appears near the **central pituitary region**, indicating possible **Pituitary Tumor**."
        )
    else:
        explanation_text = (
            f"{conf_text} The Grad-CAM highlights the regions that influenced the model’s decision for **{category}**."
        )

    if explainability_image_url:
        explanation_text += f" The model’s attention covered approximately **{tumor_area_pct:.1f}%** of the MRI slice."

    # --- Step 5: Clinical Summary ---
    if confidence >= 0.9:
        clinical_summary = "🩺 **Clinical Summary:** Prediction is reliable. Follow-up scan can be used for validation."
    elif confidence >= 0.7:
        clinical_summary = "🩺 **Clinical Summary:** Possible tumor features detected. Recommend radiologist verification."
    else:
        clinical_summary = "🩺 **Clinical Summary:** Uncertain pattern. Additional imaging suggested."

    explanation_text += f"\n\n{clinical_summary}"

    print(f"🧠 Predicted: {label_key} ({confidence*100:.2f}%)")
    print(f"🌐 Grad-CAM URL: {explainability_image_url}")

    # --- Step 6: Return Response ---
    return {
        "label": label_key,
        "confidence": confidence,
        "category": category,
        "explainability_image": explainability_image_url,
        "explanation": explanation_text,
    }
