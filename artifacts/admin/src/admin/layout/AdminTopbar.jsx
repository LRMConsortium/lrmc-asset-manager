export default function AdminTopbar() {
  return (
    <div style={{
      height: "60px",
      background: "white",
      borderBottom: "1px solid #dee2e6",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      padding: "0 20px"
    }}>
      
      {/* Region Selector */}
      <select style={{ padding: "6px 10px", borderRadius: "6px" }}>
        <option>EU Region</option>
        <option>US Region</option>
        <option>Gambia Region</option>
      </select>

      {/* Admin Profile */}
      <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
        <span>Admin</span>
        <div style={{
          width: "32px",
          height: "32px",
          background: "#6c757d",
          borderRadius: "50%"
        }} />
      </div>

    </div>
  );
}
