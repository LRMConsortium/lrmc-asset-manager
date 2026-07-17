import { useAuth } from "../context/AuthContext";
import { useRBACContext } from "./RBACContext";

export function useRBAC() {
  const { role } = useAuth();
  const { matrix, loading } = useRBACContext();

  const can = (permission) => {
    if (loading || !role) return false;
    return matrix[role]?.includes(permission) || false;
  };

  const canAny = (permissions) => {
    if (loading || !role) return false;
    return permissions.some((p) => matrix[role]?.includes(p));
  };

  const canAll = (permissions) => {
    if (loading || !role) return false;
    return permissions.every((p) => matrix[role]?.includes(p));
  };

  return { can, canAny, canAll, loading };
}
