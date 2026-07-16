import AdminSidebar from "./AdminSidebar";
import AdminTopbar from "./AdminTopbar";

export default function AdminLayout({ children }) {
  return (
    <div style={{ display: "flex", height: "100vh", background: "#f8f9fa" }}>
      
      {/* Sidebar */}
      <AdminSidebar />

      {/* Main Area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        
        {/* Topbar */}
        <AdminTopbar />

        {/* Module Content */}
        <div style={{ padding: "20px", overflowY: "auto" }}>
          {children}
        </div>

      </div>
    </div>
  );
}
