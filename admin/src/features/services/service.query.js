import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getServiceTypesApi,
  getServiceTypeByIdApi,
  createServiceTypeApi,
  updateServiceTypeApi,
  deleteServiceTypeApi,
  getServiceProvidersApi,
  getServiceProviderByIdApi,
  createServiceProviderApi,
  updateServiceProviderApi,
  deleteServiceProviderApi,
} from "../../shared/api/services.api";

// ─────────────────────────────────────────────────────────────────────────────
// KEYS
// ─────────────────────────────────────────────────────────────────────────────

const KEYS = {
  // Root scopes  ← used by invalidateQueries to bust entire scope at once
  types: ["services", "types"],
  providers: ["services", "providers"],

  // Types
  typesList: (params) => ["services", "types", "list", params],
  typeDetail: (id) => ["services", "types", "detail", id],

  // Providers
  providersList: (params) => ["services", "providers", "list", params],
  providerDetail: (id) => ["services", "providers", "detail", id],
};

// ─────────────────────────────────────────────────────────────────────────────
// SERVICE TYPES
// ─────────────────────────────────────────────────────────────────────────────

export function useServiceTypes(params = {}) {
  return useQuery({
    queryKey: KEYS.typesList(params),
    queryFn: async () => {
      const res = await getServiceTypesApi(params);
      // Backend: { data: { data: [], meta: {} } }  →  return { data: [], meta: {} }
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
// SERVICE PROVIDERS
// ─────────────────────────────────────────────────────────────────────────────

export function useServiceProviders(params = {}) {
  return useQuery({
    queryKey: KEYS.providersList(params),
    queryFn: async () => {
      const res = await getServiceProvidersApi(params);
      // Backend: { data: { data: [], meta: {} } }  →  return { data: [], meta: {} }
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
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.providers }),
  });
}

export function useUpdateServiceProvider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateServiceProviderApi,
    onSuccess: (_, { id }) => {
      // Bust all provider lists (accept filter may change which rows appear)
      qc.invalidateQueries({ queryKey: KEYS.providers });
      qc.invalidateQueries({ queryKey: KEYS.providerDetail(id) });
      // Profile data embeds provider info — refresh it too
      qc.invalidateQueries({ queryKey: KEYS.profileByProvider(id) });
    },
  });
}

export function useDeleteServiceProvider() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteServiceProviderApi,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEYS.providers });
      // Profiles linked to deleted provider should also refresh
      qc.invalidateQueries({ queryKey: KEYS.profiles });
    },
  });
}
