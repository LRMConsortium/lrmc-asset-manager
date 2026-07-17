import { createContext, useContext, useEffect, useState } from "react";
import { apiClient } from "../shared/utils/apiClient";
import { useAuth } from "../context/AuthContext";

const RBACContext = createContext();

export function RBACProvider({ children }) {
  const { user, loading: authLoading } = useAuth();
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [matrix, setMatrix] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Wait for AuthProvider to finish resolving
    if (authLoading) return;

    // Not authenticated — clear RBAC state and mark done
    if (!user) {
      setRoles([]);
      setPermissions([]);
      setMatrix({});
      setLoading(false);
      return;
    }

    // Authenticated — fetch RBAC data
    const loadRBAC = async () => {
      try {
        const data = await apiClient("backoffice/rbac");
        setRoles(data.roles || []);
        setPermissions(data.permissions || []);
        setMatrix(data.matrix || {});
      } catch (err) {
        console.error("RBAC load failed:", err);
      } finally {
        setLoading(false);
      }
    };

    loadRBAC();
  }, [authLoading, user]);

  return (
    <RBACContext.Provider value={{ roles, permissions, matrix, loading }}>
      {children}
    </RBACContext.Provider>
  );
}

export const useRBACContext = () => useContext(RBACContext);
