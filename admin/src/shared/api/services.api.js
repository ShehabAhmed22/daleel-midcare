import api from "./axios";

// ─────────────────────────────────────────────────────────────────────────────
// SERVICE TYPES
// ─────────────────────────────────────────────────────────────────────────────
export const getServiceTypesApi = (params) =>
  api.get("/services/types", { params });

export const getServiceTypeByIdApi = (id) => api.get(`/services/types/${id}`);

export const createServiceTypeApi = (data) => api.post("/services/types", data);

export const updateServiceTypeApi = ({ id, ...data }) =>
  api.put(`/services/types/${id}`, data);

export const deleteServiceTypeApi = (id) => api.delete(`/services/types/${id}`);

// ─────────────────────────────────────────────────────────────────────────────
// SERVICE PROVIDERS  (public / admin)
// ─────────────────────────────────────────────────────────────────────────────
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

// ─────────────────────────────────────────────────────────────────────────────
// MY PROVIDERS  (owner scoped)
// ─────────────────────────────────────────────────────────────────────────────
export const getMyServiceProvidersApi = (params) =>
  api.get("/services/providers/my", { params });

export const deleteMyServiceProviderApi = (id) =>
  api.delete(`/services/providers/my/${id}`);
