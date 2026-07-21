import { useNavigate } from "react-router-dom";

export default function AdminSidebar() {
  const navigate = useNavigate();

  const items = [
    { label: "Members", path: "/admin/control/members" },
    { label: "Finance", path: "/admin/control/finance" },
    { label: "Marketplace", path: "/admin/control/marketplace" },
    { label: "Back Office", path: "/admin/control/backoffice" },
    { label: "Document Review", path: "/admin/documents/review" },
    { label: "Communications", path: "/admin/control/communications" },
    { label: "Security", path: "/admin/control/security" },
    { label: "Content", path: "/admin/control/content" },
    { label: "Analytics", path: "/admin/control/analytics" },
    { label: "System", path: "/admin/control/system" },
    { label: "Governance", path: "/admin/control/governance" },
    { label: "Region Control", path: "/admin/control/regions" }
  ];

  return (
    <div style={{
      width: "260px",
      background: "#212529",
      color: "white",
      paddingTop: "20px",
      display: "flex",
      flexDirection: "column"
    }}>
      <h2 style={{ textAlign: "center", marginBottom: "20px" }}>
        LRMC Admin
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
