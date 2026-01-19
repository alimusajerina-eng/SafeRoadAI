// Base URL for all API requests, using the current page origin
const API_BASE_URL = window.location.origin;

// General helper for API requests
async function apiRequest(endpoint, options = {}) {
  // If endpoint is a full URL, use it as-is; otherwise join with base
  const url = endpoint.startsWith("http")
    ? endpoint
    : `${API_BASE_URL}${endpoint}`;

  // Default headers for all requests
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  // Get token from localStorage and add to Authorization header
  const token = localStorage.getItem("token");
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  // If body exists and is an object (not FormData), stringify to JSON
  let body = options.body;
  if (body && typeof body === "object" && !(body instanceof FormData)) {
    body = JSON.stringify(body);
  }

  // Final fetch configuration
  const config = {
    method: "GET", // default GET
    credentials: "include", // përfshin cookies
    ...options, // mbishkruan me opsionet e dhëna
    headers,
    body,
  };

  try {
    // Make the request
    const response = await fetch(url, config);
    const data = await response.json();

    // On 401 (Unauthorized) - clear token and redirect to signin
    if (response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      if (!window.location.pathname.includes("signin")) {
        window.location.href = "/signin.html";
      }
      throw new Error("Unauthorized - Please sign in again");
    }

    // Check for other errors
    if (!response.ok) {
      throw new Error(
        data.error || data.message || `API Error: ${response.status}`
      );
    }

    return data;
  } catch (error) {
    console.error("API Request Error:", error);
    throw error;
  }
}

// Check if the user is authenticated
function isAuthenticated() {
  return !!localStorage.getItem("token");
}

// Get current user data from localStorage
function getCurrentUser() {
  const userStr = localStorage.getItem("user");
  return userStr ? JSON.parse(userStr) : null;
}

// Check if the user is admin or worker
function isOwner() {
  const user = getCurrentUser();
  return user && (user.role === "admin" || user.role === "worker");
}

// Function to perform logout
function logoutUser() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  window.location.href = "/signin.html";
}

// Check if the user is a worker
function isWorker() {
  const user = getCurrentUser();
  return user && user.role === "worker";
}

// Redirect user to signin if not authenticated
function redirectIfNotAuthenticated() {
  if (!isAuthenticated()) {
    window.location.href = "/signin.html";
  }
}

// Redirect user to appropriate dashboard based on role
function redirectToDashboard() {
  const user = getCurrentUser();
  if (user) {
    if (user.role === "admin" || user.role === "worker") {
      window.location.href = "/dashboard.html";
    } else {
      window.location.href = "/dashboarduser.html";
    }
  } else {
    window.location.href = "/signin.html";
  }
}

// Logout by calling API endpoint and clearing localStorage
async function logout() {
  try {
    await apiRequest("/api/auth/logout", { method: "GET" });
  } catch (error) {
    console.error("Logout error:", error);
  } finally {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/signin.html";
  }
}

// Initialize authentication on page load
function initAuth() {
  // If token exists but no user data, attempt to fetch from API
  if (isAuthenticated() && !getCurrentUser()) {
    apiRequest("/api/auth/me")
      .then((data) => {
        if (data.success && data.data) {
          localStorage.setItem("user", JSON.stringify(data.data));
        }
      })
      .catch((error) => {
        console.error("Failed to fetch user:", error);
        logout();
      });
  }
}

// Initialize auth when page is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAuth);
} else {
  initAuth();
}

// Function to show notifications (toast)
function showToast(message, type = "info") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  // Shto klasën show për animacion
  setTimeout(() => {
    toast.classList.add("show");
  }, 100);

  // Fshi toast pas 3 sekondash
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

// Add CSS styles for toasts
const toastStyles = `
  .toast {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 12px 20px;
    border-radius: 8px;
    color: white;
    font-weight: 500;
    z-index: 1000;
    transform: translateX(100%);
    transition: transform 0.3s ease;
  }
  .toast.show {
    transform: translateX(0);
  }
  .toast-success { background: #10b981; }
  .toast-error { background: #ef4444; }
  .toast-info { background: #3b82f6; }
  .toast-warning { background: #f59e0b; }
`;

if (!document.querySelector("#toast-styles")) {
  const style = document.createElement("style");
  style.id = "toast-styles";
  style.textContent = toastStyles;
  document.head.appendChild(style);
}

// Export toast function to window
window.showToast = showToast;

// Function to update the notification badge
async function updateNotificationBadge() {
  try {
    const badges = document.querySelectorAll(".notification-badge");

    // Get the number of unread notifications
    const unreadCount = getUnreadNotificationCount();

    // Update every badge on the page
    badges.forEach((badge) => {
      if (unreadCount > 0) {
        badge.textContent = unreadCount;
        badge.style.display = "block";
      } else {
        badge.style.display = "none";
      }
    });
  } catch (error) {
    console.error("Error updating notification badge:", error);
  }
}

// Get the count of unread notifications
function getUnreadNotificationCount() {
  if (typeof notifications !== "undefined" && Array.isArray(notifications)) {
    return notifications.filter((n) => !n.read).length;
  }
  if (window.notificationDropdown) {
    return window.notificationDropdown.unreadCount || 0;
  }
  return 0;
}

// Initialize the notification badge
function initNotificationBadge() {
  if (!isAuthenticated()) return;

  updateNotificationBadge();
  setInterval(updateNotificationBadge, 10000); // refresh çdo 10 sekonda
}

// Initialize notification badge when page is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initNotificationBadge);
} else {
  initNotificationBadge();
}

// Export main helper functions for use in other scripts
window.apiRequest = apiRequest;
window.isAuthenticated = isAuthenticated;
window.getCurrentUser = getCurrentUser;
window.isOwner = isOwner;
window.isWorker = isWorker;
window.redirectIfNotAuthenticated = redirectIfNotAuthenticated;
window.redirectToDashboard = redirectToDashboard;
window.logout = logout;
window.updateNotificationBadge = updateNotificationBadge;
window.getUnreadNotificationCount = getUnreadNotificationCount;
window.initNotificationBadge = initNotificationBadge;
