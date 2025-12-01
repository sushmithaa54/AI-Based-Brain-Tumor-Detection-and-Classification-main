import { useState, useRef, useEffect } from "react";
import apiClient, { API_URLS } from "../config/api";

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [patientSearch, setPatientSearch] = useState("");
  const [isLoadingPatients, setIsLoadingPatients] = useState(false);
  const [showPatientDropdown, setShowPatientDropdown] = useState(false);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    setIsLoadingPatients(true);
    try {
      const res = await apiClient.get(API_URLS.patients);
      setPatients(res.data || []);
    } catch (err) {
      console.error("Failed to fetch patients:", err);
    } finally {
      setIsLoadingPatients(false);
    }
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert("Please select a file before uploading.");
    if (!selectedPatient) return alert("Please select a patient before uploading.");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("patient_id", String(selectedPatient.id));

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const res = await apiClient.post(API_URLS.predict, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        onUploadProgress: (event) => {
          const progress = Math.round((event.loaded * 100) / event.total);
          setUploadProgress(progress);
        },
      });

      setResult(res.data); // ✅ Full backend response stored
    } catch (err) {
      console.error("Upload failed:", err);
      alert("Upload failed: " + (err?.response?.data?.detail || err.message));
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) setFile(e.target.files[0]);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragleave" || e.type === "dragover") setDragActive(e.type !== "dragleave");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0]);
  };

  const removeFile = () => {
    setFile(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const filteredPatients = patients.filter((p) => {
    if (!patientSearch.trim()) return false;
    const s = patientSearch.toLowerCase();
    return (
      (p.first_name || "").toLowerCase().includes(s) ||
      (p.last_name || "").toLowerCase().includes(s) ||
      (p.id || "").toString().includes(s) ||
      (p.phone || "").includes(s)
    );
  });

  const handlePatientSelect = (p) => {
    setSelectedPatient(p);
    setPatientSearch(`${p.first_name} ${p.last_name} (${p.id})`);
    setShowPatientDropdown(false);
  };

  const getConfidenceColor = (c) =>
    c >= 0.8
      ? "text-green-600 bg-green-50 border-green-200"
      : c >= 0.6
      ? "text-yellow-600 bg-yellow-50 border-yellow-200"
      : "text-red-600 bg-red-50 border-red-200";

  const splitExplanation = (text = "") => {
    if (!text.includes("🩺")) return [text, ""];
    const [main, clinical] = text.split("🩺");
    return [main.trim(), clinical.trim()];
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-emerald-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">AI Brain Scan Analysis</h1>
            <p className="text-gray-600 text-lg">
              Upload MRI scans for instant tumor detection powered by neural networks
            </p>
          </div>
          <button
            onClick={() => (window.location.href = "/dashboard")}
            className="bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span>Back to Dashboard</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="space-y-6">
            <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/50 overflow-hidden">
              <div className="px-6 py-4 bg-gradient-to-r from-blue-600 to-emerald-600 text-white">
                <h2 className="text-xl font-semibold flex items-center space-x-2">Upload MRI Scan</h2>
              </div>

              <div className="p-6 space-y-6">
                {/* Patient Selector */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Patient <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={patientSearch}
                    onChange={(e) => {
                      setPatientSearch(e.target.value);
                      setShowPatientDropdown(true);
                    }}
                    placeholder="Search patient by name or ID..."
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  />
                  {showPatientDropdown && filteredPatients.length > 0 && (
                    <div className="border rounded-lg mt-2 bg-white shadow-md max-h-40 overflow-y-auto">
                      {filteredPatients.map((p) => (
                        <div
                          key={p.id}
                          onClick={() => handlePatientSelect(p)}
                          className="px-4 py-2 hover:bg-blue-50 cursor-pointer"
                        >
                          {p.first_name} {p.last_name} — ID: {p.id}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* File Upload */}
                <div>
                  {!file ? (
                    <div
                      className={`border-2 border-dashed rounded-xl p-8 text-center ${
                        dragActive ? "border-blue-400 bg-blue-50/50" : "border-gray-300 hover:border-blue-400"
                      }`}
                      onDragEnter={handleDrag}
                      onDragLeave={handleDrag}
                      onDragOver={handleDrag}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <p className="text-gray-600">Drag and drop MRI scan or click to upload</p>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*,.dcm"
                        className="hidden"
                        onChange={handleFileSelect}
                      />
                    </div>
                  ) : (
                    <div className="p-4 border rounded-lg bg-gray-50 flex justify-between items-center">
                      <div>
                        <p className="font-medium">{file.name}</p>
                        <p className="text-sm text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                      <button onClick={removeFile} className="text-red-600 hover:text-red-800">✖</button>
                    </div>
                  )}
                </div>

                {/* Upload Button */}
                <button
                  onClick={handleUpload}
                  disabled={isUploading || !selectedPatient || !file}
                  className="w-full bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white py-3 rounded-lg font-medium transition-all duration-200 shadow-lg"
                >
                  {isUploading ? `Analyzing... ${uploadProgress}%` : "Upload & Predict"}
                </button>
              </div>
            </div>
          </div>

          {/* Results Section */}
          <div>
            {result ? (
              <div className="bg-white/80 rounded-2xl shadow-xl p-6 space-y-4">
                <h2 className="text-xl font-semibold text-gray-900">AI Prediction Result</h2>

                <p className="text-md font-medium text-black">
                  Tumor Type: <span className="font-bold">{result.prediction || "Unknown"}</span>
                </p>
                <p className="text-md font-medium text-black">
                  Tumor Detection:{" "}
                  <span className="font-bold">
                    {result.prediction?.toLowerCase().includes("no") ? "No Tumor" : "Tumor Detected"}
                  </span>
                </p>

                {result.confidence !== undefined && (
                  <p className={`text-sm font-semibold border px-3 py-2 rounded-lg ${getConfidenceColor(result.confidence)}`}>
                    Confidence: {(result.confidence * 100).toFixed(2)}%
                  </p>
                )}

                {/* MRI + Grad-CAM */}
                <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h3 className="text-md font-semibold mb-2">Original MRI</h3>
                    {file && (
                      <img src={URL.createObjectURL(file)} alt="MRI" className="rounded-lg shadow-md w-full h-auto" />
                    )}
                  </div>
                  {result.explainability_image && (
                    <div>
                      <h3 className="text-md font-semibold mb-2">Grad-CAM Heatmap</h3>
                      <img
                        src={result.explainability_image}
                        alt="Grad-CAM"
                        className="rounded-lg shadow-md w-full h-auto"
                      />
                    </div>
                  )}
                </div>

                {/* 🧠 Explainability + Clinical Summary below both images */}
                {result.explanation && (() => {
                  const [mainText, clinicalText] = splitExplanation(result.explanation);
                  return (
                    <div className="mt-6 text-left space-y-4">
                      <div className="bg-blue-50 border-l-4 border-blue-500 p-5 rounded-lg shadow-sm">
                        <h4 className="text-lg font-semibold text-blue-800 mb-2">
                          🧠 Model Explainability
                        </h4>
                        <p
                          className="text-gray-800 text-sm leading-relaxed whitespace-pre-line"
                          dangerouslySetInnerHTML={{
                            __html: mainText
                              .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")
                              .replace(/\n/g, "<br/>"),
                          }}
                        ></p>
                      </div>

                      {clinicalText && (
                        <div className="bg-green-50 border-l-4 border-green-500 p-5 rounded-lg shadow-sm">
                          <h4 className="text-lg font-semibold text-green-800 mb-2">
                            🩺 Clinical Summary
                          </h4>
                          <p
                            className="text-gray-800 text-sm leading-relaxed"
                            dangerouslySetInnerHTML={{
                              __html: clinicalText
                                .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")
                                .replace(/\n/g, "<br/>"),
                            }}
                          ></p>
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Download Button */}
                {result.explainability_image && (
                  <div className="mt-6 text-center">
                    <a
                      href={result.explainability_image}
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
            ) : (
              <div className="bg-white/80 rounded-2xl shadow-xl p-8 text-center">
                <h3 className="text-lg font-semibold">Ready for Analysis</h3>
                <p className="text-gray-600">Upload an MRI scan to begin</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
