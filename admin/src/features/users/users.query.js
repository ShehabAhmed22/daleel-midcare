import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getUsersApi,
  getUserByIdApi,
  createUserApi,
  updateUserApi,
  deleteUserApi,
} from "../../shared/api/users.api";

const KEYS = {
  all: ["users"],
  list: (params) => ["users", "list", params],
  detail: (id) => ["users", "detail", id],
};

// ── GET ALL ────────────────────────────────────────────────────────────────────
export function useUsers(params = {}) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: async () => {
      const res = await getUsersApi(params);
      return res.data.data; // { users, pagination }
    },
  });
}

// ── GET ONE ────────────────────────────────────────────────────────────────────
export function useUser(id) {
  return useQuery({
    queryKey: KEYS.detail(id),
    queryFn: async () => {
      const res = await getUserByIdApi(id);
      return res.data.data.user;
    },
    enabled: !!id,
  });
}

// ── CREATE ─────────────────────────────────────────────────────────────────────
export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createUserApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}

// ── UPDATE ─────────────────────────────────────────────────────────────────────
export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateUserApi, // expects { id, ...fields }
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: KEYS.all });
      qc.invalidateQueries({ queryKey: KEYS.detail(id) });
    },
  });
}

// ── DELETE ─────────────────────────────────────────────────────────────────────
export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteUserApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}
