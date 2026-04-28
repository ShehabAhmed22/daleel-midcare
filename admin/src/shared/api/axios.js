import axios from "axios";

// const BASE_URL = "http://localhost:8080/api/";
const BASE_URL = "https://hazem-hospital-api.vercel.app/api/";
// "https://hazem-hospital-440yxj898-mostafas-projects-f004e271.vercel.app/api/";

const api = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

// attach token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token"); // Get token directly
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export default api;
