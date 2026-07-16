import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Input from "../../../shared/components/Input";

export default function SystemLogsHome() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  const loadLogs = async () => {
    try {
      setLoading(true);
      const data = await apiClient("backoffice/system/logs");
      setLogs(data.logs || []);
    } catch (err) {
      console.error("Failed to load system logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const columns = [
    { key: "timestamp", label: "Time" },
    { key: "actor", label: "Actor" },
    { key: "action", label: "Action" },
    { key: "module", label: "Module" },
    { key: "details", label: "Details" }
  ];

  const filteredLogs = logs.filter((l) =>
    (l.action || "").toLowerCase().includes(filter.toLowerCase())
  );

  const tableData = filteredLogs.map((l) => ({
    timestamp: l.timestamp,
    actor: l.actor,
    action: l.action,
    module: l.module,
    details: l.details
  }));

  return (
    <div>
      <h1>System Logs & Audit Trails</h1>
      <p>Track actions, changes, and events across the LRMC platform.</p>

      <Card>
        <Input
          label="Search Logs"
          value={filter}
          onChange={setFilter}
          placeholder="Type an action or actor..."
        />
      </Card>

      {loading ? (
        <p>Loading logs...</p>
      ) : (
        <Card>
          <Table columns={columns} data={tableData} />
        </Card>
      )}
    </div>
  );
}
