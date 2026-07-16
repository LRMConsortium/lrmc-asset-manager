import { Navigate } from "react-router-dom";
import useAuth from "../hooks/useAuth";

/**
 * AuthGate protects routes based on user role.
 *
 * Usage:
 * <AuthGate role="admin">
 *    <AdminApp />
 * </AuthGate>
 *
 * <AuthGate role="staff">
 *    <BackofficeApp />
 * </AuthGate>
 */

export default function AuthGate({ role, children }) {
  const { loggedIn, isAdmin, isStaff } = useAuth();

  // Not logged in → redirect to InfoPage
  if (!loggedIn) {
    return <Navigate to="/admin" replace />;
  }

  // Admin-only routes
  if (role === "admin" && !isAdmin) {
    return <Navigate to="/admin" replace />;
  }

  // Staff-only routes
  if (role === "staff" && !(isStaff || isAdmin)) {
    return <Navigate to="/admin" replace />;
  }

  // Allowed → render children
  return children;
}
