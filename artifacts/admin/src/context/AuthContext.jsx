import { createContext, useContext, useEffect, useState } from "react";
import { apiClient } from "../shared/utils/apiClient";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAuth = async () => {
    try {
      const data = await apiClient("auth/me");

      // /auth/me returns the user object directly (flat), not { user: {...} }
      setUser(data || null);
      setRole(data?.role || "member");
    } catch (err) {
      console.error("Auth load failed:", err);
      setUser(null);
      setRole(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ user, role, loading, reload: loadAuth }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
