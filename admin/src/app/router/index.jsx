import { createBrowserRouter, Navigate } from "react-router-dom";

// Layout & Guards
import Layout from "../../shared/layout/Layout";
import ProtectedRoute from "./ProtectedRoute";

// Pages
import Login from "../../features/auth/Login";
import Register from "../../features/auth/Register";
import ForgotPassword from "../../features/auth/ForgotPassword ";
import Dashboard from "../../features/dashboard/Dashboard";
import Categories from "../../features/categories/Categories";
import Users from "../../features/users/Users";
import Things from "../../features/things/Things";
import Services from "../../features/services/Services";
import Profile from "../../features/profile/Profile";
import Medicine from "../../features/medicine/Medicine";
import Advertisement from "../../features/advertisment/Advertisement";

export const router = createBrowserRouter([
  // ── Public (no layout) ────────────────────────────────────────────────────
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },
  { path: "/forgot-password", element: <ForgotPassword /> },

  // ── Protected (with Sidebar + Navbar) ─────────────────────────────────────
  {
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Dashboard /> },
      { path: "categories", element: <Categories /> },
      { path: "users", element: <Users /> },
      { path: "things", element: <Things /> },
      { path: "services", element: <Services /> },
      { path: "medicine", element: <Medicine /> },
      { path: "advertisment", element: <Advertisement /> },
      { path: "profile", element: <Profile /> },
    ],
  },

  // ── Fallback ──────────────────────────────────────────────────────────────
  { path: "*", element: <Navigate to="/" replace /> },
]);
