import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const client = new QueryClient({
  defaultOptions: {
    queries: {
      // ── Cache Duration ────────────────────────────────────────────────
      staleTime: 1000 * 60 * 5, // 5 minutes - data is fresh for 5 min
      gcTime: 1000 * 60 * 10, // 10 minutes - keep in cache for 10 min

      // ── Refetch Behavior ──────────────────────────────────────────────
      refetchOnWindowFocus: false, // Don't refetch when window regains focus
      refetchOnReconnect: true, // Refetch when connection is restored
      refetchOnMount: false, // Don't refetch on mount if data exists

      // ── Retry Logic ───────────────────────────────────────────────────
      retry: 1, // Retry failed requests once
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),

      // ── Network Management ────────────────────────────────────────────
      networkMode: "always", // Fetch even in offline mode (will queue)
    },
    mutations: {
      // ── Mutation Retries ──────────────────────────────────────────────
      retry: 1,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      networkMode: "always",
    },
  },
});

export default function QueryProvider({ children }) {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
