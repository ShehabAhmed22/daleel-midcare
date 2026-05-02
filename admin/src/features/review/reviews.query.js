import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getReviewsApi,
  getReviewByIdApi,
  createReviewApi,
  updateReviewApi,
  deleteReviewApi,
} from "../../shared/api/reviews.api";

const KEYS = {
  all: ["reviews"],
  list: (params) => ["reviews", "list", params],
  detail: (id) => ["reviews", "detail", id],
};

// ── GET ALL (paginated + filterable) ──────────────────────────────────────────
export function useReviews(params = {}) {
  return useQuery({
    queryKey: KEYS.list(params),
    queryFn: async () => {
      const res = await getReviewsApi(params);
      return res.data.data; // { reviews, avgRating, pagination }
    },
  });
}

// ── GET ONE ───────────────────────────────────────────────────────────────────
export function useReview(id) {
  return useQuery({
    queryKey: KEYS.detail(id),
    queryFn: async () => {
      const res = await getReviewByIdApi(id);
      return res.data.data.review;
    },
    enabled: !!id,
  });
}

// ── CREATE ────────────────────────────────────────────────────────────────────
export function useCreateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createReviewApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}

// ── UPDATE ────────────────────────────────────────────────────────────────────
export function useUpdateReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateReviewApi,
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: KEYS.all });
      qc.invalidateQueries({ queryKey: KEYS.detail(id) });
    },
  });
}

// ── DELETE ────────────────────────────────────────────────────────────────────
export function useDeleteReview() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteReviewApi,
    onSuccess: () => qc.invalidateQueries({ queryKey: KEYS.all }),
  });
}
