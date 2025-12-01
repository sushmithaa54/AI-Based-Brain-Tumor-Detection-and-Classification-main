
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { HeartPulse } from "lucide-react";
import { API_URLS } from "../config/api";
import apiClient from "../config/api";

export default function LoginPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  // ✅ LOGIN HANDLER
  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await apiClient.post(API_URLS.login, { email, password });

      // ✅ Store user info and token
      localStorage.setItem("access_token", res.data.access_token);
      localStorage.setItem("user_id", res.data.user.id);
      localStorage.setItem("user_name", res.data.user.name);
      localStorage.setItem("user_email", res.data.user.email);

      navigate("/dashboard");
    } catch (err) {
      console.error("Login error:", err.response?.data || err);
      const detail = err.response?.data?.detail;
      let message = "Login failed";

      if (Array.isArray(detail)) message = detail.map((d) => d.msg).join(", ");
      else if (typeof detail === "string") message = detail;
      else if (err.message) message = err.message;

      alert(message);
    } finally {
      setIsLoading(false);
    }
  };

  // ✅ REGISTER HANDLER (fixed)
  const handleRegister = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      alert("Please enter your name");
      return;
    }
    setIsLoading(true);

    try {
      // ✅ Backend expects 'username', not 'name'
      const res = await apiClient.post(API_URLS.register, {
        username: name,
        email,
        password,
      });

      alert("Registration successful! Please login with your credentials.");
      setIsRegisterMode(false);
      setName("");
      setEmail("");
      setPassword("");
    } catch (err) {
      console.error("Registration error:", err.response?.data || err);

      const detail = err.response?.data?.detail;
      let message = "Registration failed";

      if (Array.isArray(detail)) message = detail.map((d) => d.msg || JSON.stringify(d)).join(", ");
      else if (typeof detail === "string") message = detail;
      else if (typeof detail === "object" && detail !== null)
        message = JSON.stringify(detail);
      else if (err.message) message = err.message;

      alert("Registration failed: " + message);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setIsRegisterMode(!isRegisterMode);
    setName("");
    setEmail("");
    setPassword("");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-200 via-white to-blue-200 font-sans p-4">
      {/* Decorative Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-32 w-96 h-96 rounded-full bg-gradient-to-br from-pink-300 to-pink-500 opacity-20 blur-3xl"></div>
        <div className="absolute -bottom-40 -left-32 w-96 h-96 rounded-full bg-gradient-to-br from-blue-300 to-blue-500 opacity-20 blur-3xl"></div>
      </div>

      {/* Main Card */}
      <div className="relative w-full max-w-lg bg-white/95 backdrop-blur-sm shadow-2xl rounded-3xl p-12 border border-white/50">
        {/* Header */}
        <div className="flex flex-col items-center mb-10">
          <div className="bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 text-white rounded-full p-5 shadow-xl mb-6 transform hover:scale-105 transition-transform duration-300">
            <HeartPulse className="w-8 h-8" />
          </div>
          <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-blue-600 text-center leading-tight">
            No More Tumor
          </h1>
          <p className="text-gray-600 mt-3 text-center text-lg font-medium">
            {isRegisterMode
              ? "Join Our Healthcare Platform"
              : "Welcome Back 'S'tranger!"}
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={isRegisterMode ? handleRegister : handleLogin}
          className="space-y-8"
        >
          {isRegisterMode && (
            <div>
              <label className="block text-sm font-bold text-gray-800 mb-3">
                Your Full Name
              </label>
              <input
                type="text"
                placeholder="e.g. Dr. John Smith"
                className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl shadow-sm focus:outline-none focus:ring-4 focus:ring-purple-200 focus:border-purple-400 transition-all duration-300 text-lg font-medium bg-gray-50/50"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-3">
              Your Email
            </label>
            <input
              type="email"
              placeholder="e.g. doctor@hospital.com"
              className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl shadow-sm focus:outline-none focus:ring-4 focus:ring-pink-200 focus:border-pink-400 transition-all duration-300 text-lg font-medium bg-gray-50/50"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-800 mb-3">
              Your Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              className="w-full px-6 py-4 border-2 border-gray-200 rounded-2xl shadow-sm focus:outline-none focus:ring-4 focus:ring-blue-200 focus:border-blue-400 transition-all duration-300 text-lg font-medium bg-gray-50/50"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 rounded-2xl text-white font-black text-xl shadow-2xl bg-gradient-to-r from-pink-500 via-purple-500 to-blue-500 hover:from-pink-600 hover:via-purple-600 hover:to-blue-600 transform hover:scale-105 transition-all duration-300 hover:shadow-pink-500/25 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
          >
            {isLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>
                  {isRegisterMode ? "Creating Account..." : "Signing In..."}
                </span>
              </div>
            ) : isRegisterMode ? (
              "Create Account"
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        {/* Toggle Link */}
        <div className="flex justify-center mt-8 text-sm">
          <button
            onClick={toggleMode}
            className="text-pink-600 hover:text-pink-700 font-semibold hover:underline transition-colors duration-200"
          >
            {isRegisterMode
              ? "Already have an account? Sign In"
              : "Don't have an account? Register Now"}
          </button>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-500 text-sm mt-10 font-medium">
          © 2025 NoMoreTumor by Tech4Care– Empowering Healthcare with Intelligence
        </p>
      </div>
    </div>
  );
}
