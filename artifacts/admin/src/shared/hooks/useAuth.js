import { useState, useEffect } from "react";

export default function useAuth() {
  const [user, setUser] = useState(null);

  // Load session from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("lrmc_admin_session");
    if (saved) {
      setUser(JSON.parse(saved));
    }
  }, []);

  // Save session
  const login = (role = "admin") => {
    const session = { role, loggedIn: true };
    localStorage.setItem("lrmc_admin_session", JSON.stringify(session));
    setUser(session);
  };

  const logout = () => {
    localStorage.removeItem("lrmc_admin_session");
    setUser(null);
  };

  const isAdmin = user?.role === "admin";
  const isStaff = user?.role === "staff";

  return {
    user,
    login,
    logout,
    isAdmin,
    isStaff,
    loggedIn: !!user
  };
}
