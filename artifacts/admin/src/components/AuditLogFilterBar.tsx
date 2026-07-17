import { useState } from "react";
import { useAuditLogs } from "../context/AuditLogContext";

export default function AuditLogFilterBar() {
  const {
    filterByActor,
    filterByTarget,
    filterByAction,
    refreshAuditLogs
  } = useAuditLogs();

  const [actorId, setActorId] = useState("");
  const [targetId, setTargetId] = useState("");
  const [action, setAction] = useState("");

  return (
    <div className="flex gap-4 mb-4 items-end">
      <div>
        <label className="block text-sm font-medium mb-1">Actor User ID</label>
        <input
          type="text"
          value={actorId}
          onChange={(e) => setActorId(e.target.value)}
          className="border p-2 rounded w-40"
        />
        <button
          onClick={() => actorId && filterByActor(Number(actorId))}
          className="ml-2 px-3 py-2 bg-blue-600 text-white rounded"
        >
          Filter
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Target User ID</label>
        <input
          type="text"
          value={targetId}
          onChange={(e) => setTargetId(e.target.value)}
          className="border p-2 rounded w-40"
        />
        <button
          onClick={() => targetId && filterByTarget(Number(targetId))}
          className="ml-2 px-3 py-2 bg-blue-600 text-white rounded"
        >
          Filter
        </button>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">Action</label>
        <select
          value={action}
          onChange={(e) => setAction(e.target.value)}
          className="border p-2 rounded w-48"
        >
          <option value="">Select action</option>
          <option value="access_allowed">access_allowed</option>
          <option value="access_denied">access_denied</option>
          <option value="grant_permission">grant_permission</option>
          <option value="revoke_permission">revoke_permission</option>
          <option value="create_role">create_role</option>
          <option value="create_permission">create_permission</option>
        </select>

        <button
          onClick={() => action && filterByAction(action)}
          className="ml-2 px-3 py-2 bg-blue-600 text-white rounded"
        >
          Filter
        </button>
      </div>

      <button
        onClick={refreshAuditLogs}
        className="px-4 py-2 bg-gray-700 text-white rounded"
      >
        Reset
      </button>
    </div>
  );
}
