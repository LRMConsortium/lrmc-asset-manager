import { Link } from "react-router-dom";
import { useRBAC } from "../rbac/useRBAC";

export default function AdminSidebar() {
  const { can } = useRBAC();

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen p-4">
      <h2 className="text-xl font-bold mb-6">Admin Panel</h2>

      <nav className="flex flex-col gap-3">
        {can("view_admin_dashboard") && (
          <Link to="/dashboard" className="hover:text-blue-300 font-semibold">
            📊 HQ Dashboard
          </Link>
        )}

        <Link to="/" className="hover:text-blue-300">
          Dashboard
        </Link>

        {can("view_members") && (
          <Link to="/members" className="hover:text-blue-300">
            Members
          </Link>
        )}

        {can("view_finance") && (
          <Link to="/finance" className="hover:text-blue-300">
            Finance
          </Link>
        )}

        {can("view_compliance") && (
          <Link to="/compliance" className="hover:text-blue-300">
            Compliance
          </Link>
        )}

        {can("view_audit_log") && (
          <Link to="/audit-log" className="hover:text-blue-300">
            Audit Log
          </Link>
        )}
      </nav>
    </aside>
  );
}
