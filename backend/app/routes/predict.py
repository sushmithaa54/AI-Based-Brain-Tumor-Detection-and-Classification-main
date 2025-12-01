from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
import shutil, os
from app.util import predict_tumor
from app.core.db import db
from app.core.auth import get_current_user_id

router = APIRouter(prefix="/predict", tags=["Prediction"])
UPLOAD_DIR = os.path.join(os.getcwd(), "uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/")
async def predict(
    patient_id: int = Form(...),
    file: UploadFile = File(...),
    current_user_id: int = Depends(get_current_user_id)
):
    # Validate patient
    patient_exists = await db.pool.fetchrow(
        "SELECT id FROM patients WHERE id=$1 AND user_id=$2",
        patient_id, current_user_id
    )
    if not patient_exists:
        raise HTTPException(status_code=404, detail="Patient not found")

    # Validate file type
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    # Save uploaded file temporarily
    file_path = os.path.join(UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    try:
        # Predict tumor
        result = await predict_tumor(file_path)
        label = result["label"]
        confidence = result["confidence"]
        category = result["category"]
        explainability_image = result["explainability_image"]
        explanation = result["explanation"]
        is_tumor = "no" not in label.lower()

        # Save record in database
        query = """
            INSERT INTO images (user_id, patient_id, filename, prediction, confidence, tumor_category)
            VALUES ($1,$2,$3,$4,$5,$6)
            RETURNING id, filename, prediction, confidence, patient_id, tumor_category;
        """
        db_image = await db.pool.fetchrow(
            query, current_user_id, patient_id, file.filename, label, confidence, category
        )

        # ✅ Return all response data (without deleting files)
        return {
            "id": db_image["id"],
            "filename": db_image["filename"],
            "prediction": db_image["prediction"],
            "confidence": db_image["confidence"],
            "patient_id": db_image["patient_id"],
            "tumor_detected": is_tumor,
            "tumor_category": db_image["tumor_category"],
            "status": "success",
            "explainability_image": explainability_image,
            "explanation": explanation,
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail={"error": str(e)})

    # ⚠️ DO NOT DELETE FILES IMMEDIATELY
    # The Grad-CAM image and original upload must stay accessible
    # for static serving via `/static/...`.
