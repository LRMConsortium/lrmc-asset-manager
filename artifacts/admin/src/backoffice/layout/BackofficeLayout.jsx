import BackofficeSidebar from "./BackofficeSidebar";
import BackofficeTopbar from "./BackofficeTopbar";

export default function BackofficeLayout({ children }) {
  return (
    <div style={{ display: "flex", height: "100vh", background: "#f8f9fa" }}>
      
      {/* Sidebar */}
      <BackofficeSidebar />

      {/* Main Area */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        
        {/* Topbar */}
        <BackofficeTopbar />

        {/* Module Content */}
        <div style={{ padding: "20px", overflowY: "auto" }}>
          {children}
        </div>

      </div>
    </div>
  );
}
