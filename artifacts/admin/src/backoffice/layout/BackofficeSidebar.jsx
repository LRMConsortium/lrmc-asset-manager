import { useNavigate } from "react-router-dom";

export default function BackofficeSidebar() {
  const navigate = useNavigate();

  const items = [
    { label: "Tasks", path: "/backoffice/control/tasks" },
    { label: "Documents", path: "/backoffice/control/documents" },
    { label: "Cases", path: "/backoffice/control/cases" },
    { label: "Workflows", path: "/backoffice/control/workflows" },
    { label: "Support", path: "/backoffice/control/support" }
  ];

  return (
    <div style={{
      width: "240px",
      background: "#1f2937",
      color: "white",
      paddingTop: "20px",
      display: "flex",
      flexDirection: "column"
    }}>
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>
        Back Office
      </h2>

      {items.map((item) => (
        <button
          key={item.path}
          onClick={() => navigate(item.path)}
          style={{
            background: "none",
            border: "none",
            color: "white",
            padding: "12px 20px",
            textAlign: "left",
            cursor: "pointer",
            fontSize: "15px"
          }}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
