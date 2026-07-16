export default function BackofficeTopbar() {
  return (
    <div style={{
      height: "60px",
      background: "white",
      borderBottom: "1px solid #e5e7eb",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 20px"
    }}>
      
      {/* Staff Role */}
      <div style={{ fontSize: "16px", fontWeight: "500" }}>
        Staff Operations Center
      </div>

      {/* Staff Profile */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <span>Staff</span>
        <div style={{
          width: "32px",
          height: "32px",
          background: "#6b7280",
          borderRadius: "50%"
        }} />
      </div>

    </div>
  );
}
