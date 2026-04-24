import api from "./axios";

// Type
export const getServiceTypesApi = (params) =>
  api.get("/services/types", { params });
export const getServiceTypeByIdApi = (id) => api.get(`/services/types/${id}`);
export const createServiceTypeApi = (data) => api.post("/services/types", data);
export const updateServiceTypeApi = ({ id, ...data }) =>
  api.put(`/services/types/${id}`, data);
export const deleteServiceTypeApi = (id) => api.delete(`/services/types/${id}`);

// Provider
export const getServiceProvidersApi = (params) =>
  api.get("/services/providers", { params });
export const getServiceProviderByIdApi = (id) =>
  api.get(`/services/providers/${id}`);
export const createServiceProviderApi = (data) =>
  api.post("/services/providers", data);
export const updateServiceProviderApi = ({ id, ...data }) =>
  api.put(`/services/providers/${id}`, data);
export const deleteServiceProviderApi = (id) =>
  api.delete(`/services/providers/${id}`);
