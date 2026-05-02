import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getThingsApi,
  getThingByIdApi,
  createThingApi,
  updateThingApi,
  deleteThingApi,
} from "../../shared/api/things.api";

const KEYS = {
  all: ["things"],
  list: (params) => ["things", "list", params],
  detail: (id) => ["things", "detail", id],
};

// ── GET ALL ────────────────────────────────────────────────────────────────────
export function useThings(params = {}) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: async () => {
      const res = await getThingsApi(params);
      return res.data.data; // { things, pagination }
    },
  });
}

// ── GET ONE ────────────────────────────────────────────────────────────────────
export function useThing(id) {
  return useQuery({
    queryKey: KEYS.detail(id),
    queryFn: async () => {
      const res = await getThingByIdApi(id);
      return res.data.data.thing;
    },
    enabled: !!id,
  });
}

// ── CREATE ─────────────────────────────────────────────────────────────────────
export function useCreateThing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createThingApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}

// ── UPDATE ─────────────────────────────────────────────────────────────────────
export function useUpdateThing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateThingApi, // expects { id, ...fields }
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: KEYS.all });
      qc.invalidateQueries({ queryKey: KEYS.detail(id) });
    },
  });
}

// ── DELETE ─────────────────────────────────────────────────────────────────────
export function useDeleteThing() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteThingApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}
