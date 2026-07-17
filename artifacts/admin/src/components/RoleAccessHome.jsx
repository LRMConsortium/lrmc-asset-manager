import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RoleAccessHome() {
  const { user, role, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return; // still checking auth

    if (!user) {
      navigate("/login");
      return;
    }

    switch (role) {
      case "admin":
        navigate("/admin");
        break;
      case "staff":
        navigate("/staff");
        break;
      case "client":
        navigate("/client");
        break;
      default:
        navigate("/unauthorized");
        break;
    }
  }, [user, role, loading, navigate]);

  return (
    <div style={{ padding: "2rem" }}>
      <h2>Loading your dashboard…</h2>
    </div>
  );
}
