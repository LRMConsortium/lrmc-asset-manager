import AuditLogFilterBar from "../components/AuditLogFilterBar";
import AuditLogTable from "../components/AuditLogTable";
import { useAuditLogs } from "../context/AuditLogContext";

export default function AuditLogPage() {
  const { auditLogs, loading, error } = useAuditLogs();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">RBAC Audit Log</h1>

      <AuditLogFilterBar />

      {loading && <p>Loading audit logs...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && <AuditLogTable logs={auditLogs} />}
    </div>
  );
}
