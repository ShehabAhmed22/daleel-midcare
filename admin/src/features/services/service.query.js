import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getServiceTypesApi,
  getServiceTypeByIdApi,
  createServiceTypeApi,
  updateServiceTypeApi,
  deleteServiceTypeApi,
  getServiceProvidersApi,
  getServiceProviderByIdApi,
  getMyServiceProvidersApi,
  createServiceProviderApi,
  updateServiceProviderApi,
  deleteServiceProviderApi,
  deleteMyServiceProviderApi,
} from "../../shared/api/services.api";

// ─────────────────────────────────────────────────────────────────────────────
// KEYS
// ─────────────────────────────────────────────────────────────────────────────
const KEYS = {
  types: ["services", "types"],
  providers: ["services", "providers"],
  myProviders: ["services", "providers", "my"],

  typesList: (params) => ["services", "types", "list", params],
  typeDetail: (id) => ["services", "types", "detail", id],

  providersList: (params) => ["services", "providers", "list", params],
  providerDetail: (id) => ["services", "providers", "detail", id],
  myProvidersList: (params) => ["services", "providers", "my", "list", params],
};

// ─────────────────────────────────────────────────────────────────────────────
// SERVICE TYPES
// ─────────────────────────────────────────────────────────────────────────────

export function useServiceTypes(params = {}) {
  return useQuery({
    queryKey: KEYS.typesList(params),
    queryFn: async () => {
      const res = await getServiceTypesApi(params);
      return res.data.data;
    },
  });
}

export function useServiceType(id) {
  return useQuery({
    queryKey: KEYS.typeDetail(id),
    queryFn: async () => {
      const res = await getServiceTypeByIdApi(id);
      return res.data.data.data;
    },
    enabled: !!id,
  });
}

export function useCreateServiceType() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createServiceTypeApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.types }),
  });
}

export function useUpdateServiceType() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateServiceTypeApi,
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: KEYS.types });
      qc.invalidateQueries({ queryKey: KEYS.typeDetail(id) });
    },
  });
}

export function useDeleteServiceType() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteServiceTypeApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.types }),
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// SERVICE PROVIDERS  (public)
// ─────────────────────────────────────────────────────────────────────────────

export function useServiceProviders(params = {}) {
  return useQuery({
    queryKey: KEYS.providersList(params),
    queryFn: async () => {
      const res = await getServiceProvidersApi(params);
      return res.data.data;
    },
  });
}

export function useServiceProvider(id) {
  return useQuery({
    queryKey: KEYS.providerDetail(id),
    queryFn: async () => {
      const res = await getServiceProviderByIdApi(id);
      return res.data.data.data;
    },
    enabled: !!id,
  });
}

export function useCreateServiceProvider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createServiceProviderApi,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.providers });
      qc.invalidateQueries({ queryKey: KEYS.myProviders });
    },
  });
}

export function useUpdateServiceProvider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateServiceProviderApi,
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: KEYS.providers });
      qc.invalidateQueries({ queryKey: KEYS.providerDetail(id) });
      qc.invalidateQueries({ queryKey: KEYS.myProviders });
    },
  });
}

export function useDeleteServiceProvider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteServiceProviderApi,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.providers });
      qc.invalidateQueries({ queryKey: KEYS.myProviders });
    },
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// MY PROVIDERS  (owner scoped)
// ─────────────────────────────────────────────────────────────────────────────

export function useMyServiceProviders(params = {}) {
  return useQuery({
    queryKey: KEYS.myProvidersList(params),
    queryFn: async () => {
      const res = await getMyServiceProvidersApi(params);
      return res.data.data; // { data: [], meta: {} }
    },
  });
}

export function useDeleteMyServiceProvider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteMyServiceProviderApi, // (id) => api.delete(`/services/providers/my/${id}`)
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.myProviders });
      qc.invalidateQueries({ queryKey: KEYS.providers });
    },
  });
}
