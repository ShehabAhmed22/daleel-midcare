import api from "./axios";

export const getReviewsApi = (params) => api.get("/reviews", { params });
export const getReviewByIdApi = (id) => api.get(`/reviews/${id}`);
export const createReviewApi = (data) => api.post("/reviews", data);
export const updateReviewApi = ({ id, ...data }) =>
  api.put(`/reviews/${id}`, data);
export const deleteReviewApi = (id) => api.delete(`/reviews/${id}`);
