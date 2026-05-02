import api from "./axios";

export const getAssignmentsApi = (params) =>
  api.get("/services/assignments", { params });
export const getAssignmentByIdApi = (id) =>
  api.get(`/services/assignments/${id}`);
export const createAssignmentApi = (data) =>
  api.post("/services/assignments", data);
export const updateAssignmentApi = ({ id, ...data }) =>
  api.put(`/services/assignments/${id}`, data);
export const deleteAssignmentApi = (id) =>
  api.delete(`/services/assignments/${id}`);
