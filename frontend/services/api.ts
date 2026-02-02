import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear token and redirect to login on unauthorized
      // But don't redirect if we're already on the login page (to allow login errors to show)
      localStorage.removeItem("token");
      if (typeof window !== "undefined" && 
          !window.location.pathname.includes("/login") && 
          !error.config?.url?.includes("/auth/login") &&
          !error.config?.url?.includes("/auth/register")) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;
