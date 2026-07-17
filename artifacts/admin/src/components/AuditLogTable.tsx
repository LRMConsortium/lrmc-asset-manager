import { AuditLogEntry } from "../api/rbacAuditClient";

interface Props {
  logs: AuditLogEntry[];
}

export default function AuditLogTable({ logs }: Props) {
  return (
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
        {logs.map((log) => (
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
  );
}
