import { useAuth } from "../context/AuthContext";
import { useRBAC } from "../rbac/useRBAC";
import { Redirect } from "wouter";

export default function ProtectedRoute({ children, allow }) {
  const { user, role, loading: authLoading } = useAuth();
  const { loading: rbacLoading } = useRBAC();

  // Hold until both auth and RBAC have resolved — prevents premature redirects
  if (authLoading || rbacLoading) {
    return <div style={{ padding: "2rem" }}>Checking access…</div>;
  }

  if (!user) {
    return <Redirect to="/hq/login" />;
  }

  const allowedRoles = Array.isArray(allow) ? allow : [allow];

  if (!allowedRoles.includes(role)) {
    return <Redirect to="/unauthorized" />;
  }

  return children;
}
