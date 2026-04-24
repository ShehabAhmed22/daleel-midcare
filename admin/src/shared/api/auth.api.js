import api from "./axios";

export const loginApi = (data) => api.post("/auth/login", data);

export const registerApi = (data) => api.post("/auth/register", data);

export const profileApi = () => api.get("/auth/profile");

export const logoutApi = () => api.post("/auth/logout");
