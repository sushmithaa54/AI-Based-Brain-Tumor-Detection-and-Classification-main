// utils/auth.js
// Safe Auth Utility — prevents .toLowerCase() crash

export const isTokenExpired = (error) => {
  try {
    const detail = error?.response?.data?.detail;

    // 🧩 Safely normalize before checking text
    const message = typeof detail === "string"
      ? detail.toLowerCase()
      : (typeof error.message === "string" ? error.message.toLowerCase() : "");

    return (
      message.includes("token") ||
      message.includes("expired") ||
      message.includes("unauthorized")
    );
  } catch {
    return false;
  }
};

export const handleTokenExpiration = () => {
  alert("Your session has expired. Please log in again.");
  localStorage.removeItem("access_token");
  window.location.href = "/login";
};
