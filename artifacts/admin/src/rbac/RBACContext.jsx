import { createContext, useContext, useEffect, useState } from "react";
import { apiClient } from "../shared/utils/apiClient";

const RBACContext = createContext();

export function RBACProvider({ children }) {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [matrix, setMatrix] = useState({});
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    loadRBAC();
  }, []);

  return (
    <RBACContext.Provider value={{ roles, permissions, matrix, loading }}>
      {children}
    </RBACContext.Provider>
  );
}

export const useRBACContext = () => useContext(RBACContext);
