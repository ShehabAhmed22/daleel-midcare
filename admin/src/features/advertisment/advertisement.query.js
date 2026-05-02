import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getAdvertisementsApi,
  getAdvertisementByIdApi,
  createAdvertisementApi,
  updateAdvertisementApi,
  deleteAdvertisementApi,
} from "../../shared/api/advertisement.api";

const KEYS = {
  all: ["advertisements"],
  list: (params) => ["advertisements", "list", params],
  detail: (id) => ["advertisements", "detail", id],
};

// ── GET ALL (paginated + filterable) ──────────────────────────────────────────
export function useAdvertisements(params = {}) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: async () => {
      const res = await getAdvertisementsApi(params);
      return res.data.data; // { advertisements, pagination }
    },
  });
}

// ── GET ONE ───────────────────────────────────────────────────────────────────
export function useAdvertisement(id) {
  return useQuery({
    queryKey: KEYS.detail(id),
    queryFn: async () => {
      const res = await getAdvertisementByIdApi(id);
      return res.data.data.advertisement;
    },
    enabled: !!id,
  });
}

// ── CREATE ────────────────────────────────────────────────────────────────────
export function useCreateAdvertisement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createAdvertisementApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}

// ── UPDATE ────────────────────────────────────────────────────────────────────
export function useUpdateAdvertisement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateAdvertisementApi, // expects { id, ...fields }
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: KEYS.all });
      qc.invalidateQueries({ queryKey: KEYS.detail(id) });
    },
  });
}

// ── DELETE ────────────────────────────────────────────────────────────────────
export function useDeleteAdvertisement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteAdvertisementApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}
