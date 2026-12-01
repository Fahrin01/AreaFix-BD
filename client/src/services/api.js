import axios from "axios";

// Central Axios instance. Every other *Service.js file imports this
// instead of calling axios directly, so auth headers & error handling
// stay in one place.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Attach the JWT (if we have one) to every outgoing request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("areafix_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Central place to react to auth failures — e.g. token expired.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("areafix_token");
    }
    return Promise.reject(error);
  }
);

export default api;
