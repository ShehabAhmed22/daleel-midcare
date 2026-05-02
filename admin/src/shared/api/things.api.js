import api from "./axios";

export const getThingsApi = (params) => api.get("/things", { params });
export const getThingByIdApi = (id) => api.get(`/things/${id}`);
export const createThingApi = (data) => api.post("/things", data);
export const updateThingApi = ({ id, ...data }) =>
  api.put(`/things/${id}`, data);
export const deleteThingApi = (id) => api.delete(`/things/${id}`);
