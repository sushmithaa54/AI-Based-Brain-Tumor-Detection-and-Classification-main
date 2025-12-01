import React from "react";

const ResultCard = ({ result }) => {
  if (!result) return null;

  const {
    prediction,
    confidence,
    tumor_category,
    explainability_image,
    explanation,
  } = result;

  // 🧠 Dynamic color for tumor type
  const getCategoryColor = (category) => {
    switch (category?.toLowerCase()) {
      case "glioma tumor":
        return "text-red-600";
      case "meningioma tumor":
        return "text-orange-600";
      case "pituitary tumor":
        return "text-yellow-600";
      case "no tumor detected":
      case "no tumor":
        return "text-green-600";
      default:
        return "text-gray-600";
    }
  };

  // 📊 Confidence progress bar color
  const getProgressColor = () => {
    if (confidence >= 0.85) return "bg-green-500";
    if (confidence >= 0.6) return "bg-yellow-500";
    return "bg-red-500";
  };

  // 🔗 Handle Grad-CAM image URL
  const gradcamUrl = explainability_image
    ? explainability_image.startsWith("http")
      ? explainability_image
      : `http://localhost:8000${explainability_image}`
    : null;

  // ✨ Extract Clinical Summary (🩺 section)
  const [mainExplanation, clinicalSummary] = explanation
    ? explanation.split("🩺")
    : ["", ""];

  return (
    <div className="max-w-2xl mx-auto mt-10 bg-white shadow-xl rounded-2xl border border-gray-200 overflow-hidden p-6">
      {/* Header */}
      <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">
        🧠 AI Prediction Result
      </h2>

      {/* Tumor Info */}
      <div className="text-center space-y-2 mb-6">
        <p className="text-lg">
          <span className="font-semibold text-gray-700">Tumor Type: </span>
          <span className={`${getCategoryColor(tumor_category)} font-semibold`}>
            {tumor_category || "Unknown"}
          </span>
        </p>
        <p className="text-lg">
          <span className="font-semibold text-gray-700">Model Label:</span>{" "}
          {prediction || "Unknown"}
        </p>
        <p className="text-lg">
          <span className="font-semibold text-gray-700">Confidence:</span>{" "}
          {(confidence * 100).toFixed(2)}%
        </p>

        {/* Confidence bar */}
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`${getProgressColor()} h-3 rounded-full transition-all`}
            style={{ width: `${confidence * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Grad-CAM Image */}
      <div className="mt-6 text-center">
        <h3 className="text-lg font-semibold text-gray-700 mb-3">
          🔍 Grad-CAM Heatmap
        </h3>
        {gradcamUrl ? (
          <div className="rounded-xl border border-gray-300 shadow-md overflow-hidden">
            <img
              src={`${gradcamUrl}?t=${Date.now()}`}
              alt="Grad-CAM Visualization"
              className="w-full h-auto object-contain"
            />
          </div>
        ) : (
          <p className="text-gray-500 italic">
            No Grad-CAM image available for this prediction.
          </p>
        )}

        {/* Download Button */}
        {gradcamUrl && (
          <div className="mt-5">
            <a
              href={gradcamUrl}
              download="GradCAM_Image.jpg"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 text-white 
                         font-semibold rounded-lg shadow-md hover:bg-indigo-700 
                         hover:shadow-lg hover:scale-105 transition-transform duration-200"
            >
              ⬇️ Download Grad-CAM
            </a>
          </div>
        )}
      </div>

      {/* 🧠 Explainability Section */}
      {explanation && (
        <div className="mt-10 bg-gray-50 border border-gray-200 rounded-xl p-5 shadow-sm text-gray-700 leading-relaxed">
          <h3 className="text-lg font-semibold text-gray-800 mb-3">
            🤖 Model Explainability
          </h3>

          {/* Main AI Explanation */}
          <p
            className="text-sm whitespace-pre-line mb-3"
            dangerouslySetInnerHTML={{
              __html: mainExplanation
                .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")
                .replace(/\n/g, "<br/>"),
            }}
          />

          {/* 🩺 Clinical Summary */}
          {clinicalSummary && (
            <div className="mt-4 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-md shadow-sm">
              <p className="font-semibold text-blue-800 mb-1">
                🩺 Clinical Summary
              </p>
              <p
                className="text-sm text-gray-700"
                dangerouslySetInnerHTML={{
                  __html: clinicalSummary
                    .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")
                    .replace(/\n/g, "<br/>"),
                }}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ResultCard;
