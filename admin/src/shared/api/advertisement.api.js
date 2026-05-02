import api from "./axios";

/**
 * GET /api/advertisements
 * @param {Object} params - { page, limit, search, isActive, thingId, serviceProviderId }
 */
export const getAdvertisementsApi = (params) =>
  api.get("/advertisements", { params });

/**
 * GET /api/advertisements/:id
 */
export const getAdvertisementByIdApi = (id) => api.get(`/advertisements/${id}`);

/**
 * POST /api/advertisements
 * @param {Object} data - { title, desc?, image?, isActive?, thingId?, serviceProviderId? }
 */
export const createAdvertisementApi = (data) =>
  api.post("/advertisements", data);

/**
 * PUT /api/advertisements/:id
 * @param {Object} payload - { id, ...fields }
 */
export const updateAdvertisementApi = ({ id, ...data }) =>
  api.put(`/advertisements/${id}`, data);

/**
 * DELETE /api/advertisements/:id
 */
export const deleteAdvertisementApi = (id) =>
  api.delete(`/advertisements/${id}`);
