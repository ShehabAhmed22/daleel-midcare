import api from "./axios";

export const getCategoriesApi = (params) => api.get("/categories", { params });
export const getRootCategoriesApi = (params) =>
  api.get("/categories/roots", { params });
export const expandCategoryApi = (id) => api.get(`/categories/${id}/expand`);
export const getCategoryByIdApi = (id) => api.get(`/categories/${id}`);
export const createCategoryApi = (data) => api.post("/categories", data);
export const updateCategoryApi = ({ id, ...data }) =>
  api.put(`/categories/${id}`, data);
export const deleteCategoryApi = (id) => api.delete(`/categories/${id}`);
