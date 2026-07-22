import { useAuth } from "../context/AuthContext";
import { useRBAC } from "../rbac/useRBAC";
import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ children, allow }) {
  const { user, role, loading: authLoading } = useAuth();
  const { loading: rbacLoading } = useRBAC();

  // Hold until both auth and RBAC have resolved — prevents premature redirects
  if (authLoading || rbacLoading) {
    return <div style={{ padding: "2rem" }}>Checking access…</div>;
  }

  if (!user) {
    return <Navigate to="/hq/login" replace />;
  }

  const allowedRoles = Array.isArray(allow) ? allow : [allow];

  if (!allowedRoles.includes(role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
}
