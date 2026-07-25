import { Redirect } from "wouter";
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
    return <Redirect to="/admin" />;
  }

  // Admin-only routes
  if (role === "admin" && !isAdmin) {
    return <Redirect to="/admin" />;
  }

  // Staff-only routes
  if (role === "staff" && !(isStaff || isAdmin)) {
    return <Redirect to="/admin" />;
  }

  // Allowed → render children
  return children;
}
