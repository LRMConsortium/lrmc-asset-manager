import { useAuditLogs } from "../context/AuditLogContext";

export default function AuditLogPage() {
  const {
    auditLogs,
    loading,
    error,
    refreshAuditLogs,
    filterByActor,
    filterByTarget,
    filterByAction
  } = useAuditLogs();

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">RBAC Audit Log</h1>

      <div className="flex gap-4 mb-4">
        <button onClick={refreshAuditLogs} className="px-4 py-2 bg-blue-600 text-white rounded">
          Refresh
        </button>

        <button onClick={() => filterByAction("access_denied")} className="px-4 py-2 bg-red-600 text-white rounded">
          Show Access Denied
        </button>

        <button onClick={() => filterByAction("access_allowed")} className="px-4 py-2 bg-green-600 text-white rounded">
          Show Access Allowed
        </button>
      </div>

      {loading && <p>Loading audit logs...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && (
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-gray-200">
              <th className="border p-2">Actor</th>
              <th className="border p-2">Action</th>
              <th className="border p-2">Role</th>
              <th className="border p-2">Permission</th>
              <th className="border p-2">Target</th>
              <th className="border p-2">Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {auditLogs.map((log) => (
              <tr key={log.id}>
                <td className="border p-2">{log.actor_user_id}</td>
                <td className="border p-2">{log.action}</td>
                <td className="border p-2">{log.role ?? "-"}</td>
                <td className="border p-2">{log.permission ?? "-"}</td>
                <td className="border p-2">{log.target_user_id ?? "-"}</td>
                <td className="border p-2">{log.created_at}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
