import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useRBAC } from "../rbac/useRBAC";
import AuditLogPage from "../pages/AuditLogPage";

export default function ProtectedAuditLogRoute() {
  const { user, loading: authLoading } = useAuth();
  const { can, loading: rbacLoading } = useRBAC();

  if (authLoading || rbacLoading) {
    return <p>Loading...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!can("view_audit_log")) {
    return <Navigate to="/" replace />;
  }

  return <AuditLogPage />;
}
