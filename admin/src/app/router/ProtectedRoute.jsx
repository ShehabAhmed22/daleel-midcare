import { Navigate } from "react-router-dom";
import { useAuth } from "../providers/AuthProvider";

/**
 * Wraps protected pages.
 * - If still loading → show spinner
 * - If no user      → redirect to /login
 * - Otherwise       → render children
 */
export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading)
    return (
      <div className="h-screen flex items-center justify-center text-gray-800 dark:text-gray-800">
        Loading...
      </div>
    );

  if (!user) return <Navigate to="/login" replace />;

  return children;
}
