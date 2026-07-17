import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, allow }) {
  const { user, role, loading } = useAuth();

  if (loading) {
    return <div style={{ padding: "2rem" }}>Checking access…</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // allow can be: string ("admin") or array (["admin","staff"])
  const allowedRoles = Array.isArray(allow) ? allow : [allow];

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
