import api from "./axios";

export const loginApi = (data) => api.post("/auth/login", data);
export const registerApi = (data) => api.post("/auth/register", data);
export const profileApi = () => api.get("/auth/profile");
export const logoutApi = () => api.post("/auth/logout");

// Reset password flow — 3 steps
export const forgotPasswordApi = (data) =>
  api.post("/auth/forgot-password", data);
export const verifyOTPApi = (data) => api.post("/auth/verify-otp", data);
export const resetPasswordApi = (data) =>
  api.post("/auth/reset-password", data);
