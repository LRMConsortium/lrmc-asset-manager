import { useNavigate } from "react-router-dom";
import useAuth from "../shared/hooks/useAuth";

export default function InfoPage() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleAdminLogin = () => {
    login("admin");
    navigate("/admin/control");
  };

  const handleStaffLogin = () => {
    login("staff");
    navigate("/backoffice/control");
  };

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        background: "#f5f5f5"
      }}
    >
      <div
        style={{
          background: "white",
          padding: "40px",
          borderRadius: "12px",
          width: "480px",
          textAlign: "center",
          boxShadow: "0 4px 20px rgba(0,0,0,0.1)"
        }}
      >
        <h1>LRMC Virtual Headquarters</h1>
        <p style={{ marginTop: "10px", marginBottom: "30px" }}>
          Welcome to the LRMC Institutional Control Center.  
          Choose your access role to enter the system.
        </p>

        <button
          onClick={handleAdminLogin}
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "12px",
            borderRadius: "8px",
            background: "#007bff",
            color: "white",
            border: "none",
            cursor: "pointer"
          }}
        >
          Enter as Admin
        </button>

        <button
          onClick={handleStaffLogin}
          style={{
            width: "100%",
            padding: "12px",
            borderRadius: "8px",
            background: "#28a745",
            color: "white",
            border: "none",
            cursor: "pointer"
          }}
        >
          Enter as Staff
        </button>
      </div>
    </div>
  );
}
