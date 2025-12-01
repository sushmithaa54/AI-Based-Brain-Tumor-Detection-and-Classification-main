import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000";

export const API_URLS = {
  login: `${API_BASE_URL}/users/login`,
  register: `${API_BASE_URL}/users/register`,
  me: `${API_BASE_URL}/users/me`,
  patients: `${API_BASE_URL}/patients/`,   // ✅ add trailing slash

  predict: `${API_BASE_URL}/predict/`,
  history: `${API_BASE_URL}/history`,
};

// Create an axios client instance with automatic token handling
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach Bearer token if available
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token") || localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);


export default apiClient;
