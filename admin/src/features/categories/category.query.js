import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getCategoriesApi,
  getRootCategoriesApi,
  expandCategoryApi,
  getCategoryByIdApi,
  createCategoryApi,
  updateCategoryApi,
  deleteCategoryApi,
} from "../../shared/api/categories.api";

const KEYS = {
  all: ["categories"],
  list: (params) => ["categories", "list", params],
  roots: (params) => ["categories", "roots", params],
  expand: (id) => ["categories", "expand", id],
  detail: (id) => ["categories", "detail", id],
};

// ── GET ALL (paginated, filterable) ───────────────────────────────────────────
export function useCategories(params = {}) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: async () => {
      const res = await getCategoriesApi(params);
      return res.data.data; // { categories, pagination }
    },
  });
}

// ── GET ROOT CATEGORIES (big fathers only, parentId = null) ───────────────────
export function useRootCategories(params = {}) {
  return useQuery({
    queryKey: KEYS.roots(params),
    queryFn: async () => {
      const res = await getRootCategoriesApi(params);
      return res.data.data.categories;
    },
  });
}

// ── EXPAND CATEGORY (sub-cats + things + providers) ───────────────────────────
export function useExpandCategory(id) {
  return useQuery({
    queryKey: KEYS.expand(id),
    queryFn: async () => {
      const res = await expandCategoryApi(id);
      return res.data.data.category;
    },
    enabled: !!id,
  });
}

// ── GET ONE ────────────────────────────────────────────────────────────────────
export function useCategory(id) {
  return useQuery({
    queryKey: KEYS.detail(id),
    queryFn: async () => {
      const res = await getCategoryByIdApi(id);
      return res.data.data.category;
    },
    enabled: !!id,
  });
}

// ── CREATE ─────────────────────────────────────────────────────────────────────
export function useCreateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createCategoryApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}

// ── UPDATE ─────────────────────────────────────────────────────────────────────
export function useUpdateCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateCategoryApi,
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: KEYS.all });
      qc.invalidateQueries({ queryKey: KEYS.detail(id) });
      qc.invalidateQueries({ queryKey: KEYS.expand(id) });
    },
  });
}

// ── DELETE ─────────────────────────────────────────────────────────────────────
export function useDeleteCategory() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteCategoryApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}
