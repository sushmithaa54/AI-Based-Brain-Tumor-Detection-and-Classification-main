
import { useEffect, useState } from "react";
import axios from "axios";
import { API_URLS } from "../config/api";

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterResult, setFilterResult] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const token = localStorage.getItem("access_token");
        const user_id = localStorage.getItem("user_id");
        
        if (!token) {
          console.error("Authentication token not found");
          setLoading(false);
          return;
        }

        const res = await axios.get(API_URLS.history, {
          params: { user_id },
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        setHistory(res.data);
      } catch (error) {
        console.error("Failed to fetch history:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  // Filter and sort history
  const filteredHistory = history
    .filter((item) => {
      const matchesSearch = item.filename.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filterResult === "all" || 
        item.prediction.toLowerCase().includes(filterResult.toLowerCase());
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => {
      if (sortOrder === "newest") {
        return new Date(b.uploaded_at) - new Date(a.uploaded_at);
      } else if (sortOrder === "oldest") {
        return new Date(a.uploaded_at) - new Date(b.uploaded_at);
      } else if (sortOrder === "confidence") {
        return b.confidence - a.confidence;
      }
      return 0;
    });

  const getResultColor = (prediction, confidence) => {
    const pred = prediction.toLowerCase();
    if (pred.includes("no tumor") || pred.includes("normal")) {
      return "bg-green-50 text-green-700 border-green-200";
    } else if (pred.includes("tumor") || pred.includes("abnormal")) {
      return confidence >= 0.8 
        ? "bg-red-50 text-red-700 border-red-200"
        : "bg-orange-50 text-orange-700 border-orange-200";
    }
    return "bg-gray-50 text-gray-700 border-gray-200";
  };

  const getResultIcon = (prediction, confidence) => {
    const pred = prediction.toLowerCase();
    if (pred.includes("no tumor") || pred.includes("normal")) {
      return "✅";
    } else if (pred.includes("tumor") || pred.includes("abnormal")) {
      return confidence >= 0.8 ? "🔴" : "⚠️";
    }
    return "ℹ️";
  };

  const getConfidenceBarColor = (confidence) => {
    if (confidence >= 0.8) return "bg-green-500";
    if (confidence >= 0.6) return "bg-yellow-500";
    return "bg-red-500";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-emerald-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 mx-auto mb-4 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
          <p className="text-gray-600 text-lg">Loading scan history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-emerald-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Scan History</h1>
          <p className="text-gray-600 text-lg">Complete archive of your brain scan analyses</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <StatsCard
            title="Total Scans"
            value={history.length}
            icon="📊"
            color="from-blue-500 to-blue-600"
          />
          <StatsCard
            title="Normal Results"
            value={history.filter(h => h.prediction.toLowerCase().includes("no tumor")).length}
            icon="✅"
            color="from-green-500 to-green-600"
          />
          <StatsCard
            title="Abnormal Results"
            value={history.filter(h => {
              const pred = h.prediction.toLowerCase();
              return (
                pred.includes("meningioma") ||
                pred.includes("glioma") ||
                pred.includes("pituitary tumor")
              );
            }).length}
            icon="🔴"
            color="from-red-500 to-red-600"
          />
          <StatsCard
            title="High Confidence"
            value={history.filter(h => h.confidence >= 0.8).length}
            icon="🎯"
            color="from-purple-500 to-purple-600"
          />
        </div>

        {/* Controls */}
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/50 p-6 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="h-3 w-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  className="block w-full pl-8 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                  placeholder="Search by filename..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>

            {/* Filter */}
            <div className="md:w-48">
              <select
                className="w-full py-3 px-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                value={filterResult}
                onChange={(e) => setFilterResult(e.target.value)}
              >
                <option value="all">All Results</option>
                <option value="0">Normal Only</option>
                <option value="1">Abnormal Only</option>
              </select>
            </div>

            {/* Sort */}
            <div className="md:w-48">
              <select
                className="w-full py-3 px-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-gray-50 focus:bg-white"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="confidence">Highest Confidence</option>
              </select>
            </div>
          </div>
        </div>

        {/* History Cards */}
        {filteredHistory.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/50 p-12 text-center">
            <div className="w-12 h-12 mx-auto mb-4 bg-gray-200 rounded-full flex items-center justify-center">
              <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Scans Found</h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || filterResult !== "all" 
                ? "No scans match your current filters" 
                : "You haven't uploaded any scans yet"}
            </p>
            {!searchTerm && filterResult === "all" && (
              <button
                onClick={() => window.location.href = '/dashboard'}
                className="bg-gradient-to-r from-blue-600 to-emerald-600 hover:from-blue-700 hover:to-emerald-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg hover:shadow-xl"
              >
                Upload Your First Scan
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredHistory.map((scan) => (
              <ScanCard key={scan.id} scan={scan} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Stats Card Component
function StatsCard({ title, value, icon, color }) {
  return (
    <div className="bg-white/80 backdrop-blur-lg rounded-xl shadow-lg border border-white/50 p-4">
      <div className="flex items-center">
        <div className={`w-8 h-8 bg-gradient-to-r ${color} rounded-lg flex items-center justify-center text-white text-sm mr-4`}>
          {icon}
        </div>
        <div>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          <p className="text-sm text-gray-600">{title}</p>
        </div>
      </div>
    </div>
  );
}

// Scan Card Component
function ScanCard({ scan }) {
  const resultColor = (prediction, confidence) => {
    const pred = prediction.toLowerCase();
    if (pred.includes("no tumor") || pred.includes("normal")) {
      return "bg-green-50 text-green-700 border-green-200";
    } else if (pred.includes("tumor") || pred.includes("abnormal")) {
      return confidence >= 0.8 
        ? "bg-red-50 text-red-700 border-red-200"
        : "bg-orange-50 text-orange-700 border-orange-200";
    }
    return "bg-gray-50 text-gray-700 border-gray-200";
  };

  const resultIcon = (prediction, confidence) => {
    const pred = prediction.toLowerCase();
    if (pred.includes("no tumor") || pred.includes("normal")) {
      return "✅";
    } else if (pred.includes("tumor") || pred.includes("abnormal")) {
      return confidence >= 0.8 ? "🔴" : "⚠️";
    }
    return "ℹ️";
  };

  const confidenceBarColor = (confidence) => {
    if (confidence >= 0.8) return "bg-green-500";
    if (confidence >= 0.6) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-white/50 overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:scale-[1.02]">
      {/* Header */}
      <div className="px-6 py-4 bg-gradient-to-r from-gray-600 to-gray-700 text-white">
        <div className="flex items-center space-x-2">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          <h3 className="font-semibold text-sm truncate">{scan.filename}</h3>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-4">
        {/* Result Badge */}
        <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full border-2 text-sm font-medium ${resultColor(scan.prediction, scan.confidence)}`}>
          <span className="text-xs">{resultIcon(scan.prediction, scan.confidence)}</span>
          <span>{scan.prediction}</span>
        </div>

        {/* Confidence */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-600">Confidence</span>
            <span className="text-lg font-bold text-gray-900">
              {(scan.confidence * 100).toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className={`h-2 rounded-full transition-all duration-500 ${confidenceBarColor(scan.confidence)}`}
              style={{ width: `${scan.confidence * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Date */}
        <div className="pt-3 border-t border-gray-200">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span className="flex items-center space-x-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Analyzed</span>
            </span>
            <span className="font-medium">
              {new Date(scan.uploaded_at).toLocaleDateString()}
            </span>
          </div>
          <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
            <span>Time</span>
            <span>{new Date(scan.uploaded_at).toLocaleTimeString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
