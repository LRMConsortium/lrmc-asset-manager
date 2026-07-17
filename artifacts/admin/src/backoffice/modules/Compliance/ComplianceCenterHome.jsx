import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import RBACModuleGuard from "../../../rbac/RBACModuleGuard";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Button from "../../../shared/components/Button";
import Modal from "../../../shared/components/Modal";
import Input from "../../../shared/components/Input";

export default function ComplianceCenterHome() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState(null);

  // Load compliance records
  const loadRecords = async () => {
    try {
      setLoading(true);
      const data = await apiClient("backoffice/compliance");
      setRecords(data.records || []);
    } catch (err) {
      console.error("Failed to load compliance records:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  // Create compliance record
  const createRecord = async () => {
    const title = prompt("Enter compliance issue title:");
    if (!title) return;

    await apiClient("backoffice/compliance/create", "POST", { title });
    loadRecords();
  };

  // Resolve compliance issue
  const resolveRecord = async (id) => {
    await apiClient(`backoffice/compliance/${id}/resolve`, "POST");
    loadRecords();
    setSelected(null);
  };

  const columns = [
    { key: "title", label: "Issue" },
    { key: "category", label: "Category" },
    { key: "severity", label: "Severity" },
    { key: "reportedBy", label: "Reported By" },
    { key: "status", label: "Status" },
    { key: "actions", label: "Actions" }
  ];

  const filteredRecords = records.filter((r) =>
    r.title.toLowerCase().includes(filter.toLowerCase())
  );

  const tableData = filteredRecords.map((r) => ({
    title: r.title,
    category: r.category,
    severity: r.severity,
    reportedBy: r.reportedBy,
    status: r.status,
    actions: (
      <Button
        variant="neutral"
        onClick={() => setSelected(r)}
        style={{ padding: "6px 10px" }}
      >
        Manage
      </Button>
    )
  }));

  return (
    <RBACModuleGuard allow={{ any: ["view_compliance", "audit_compliance"] }}>
    <div>
      <h1>Compliance Center</h1>
      <p>Manage audits, violations, policy breaches, and internal investigations.</p>

      <Button variant="primary" onClick={createRecord}>
        + Create Compliance Record
      </Button>

      <Card>
        <Input
          label="Search Compliance Issues"
          value={filter}
          onChange={setFilter}
          placeholder="Type an issue title..."
        />
      </Card>

      {loading ? (
        <p>Loading compliance records...</p>
      ) : (
        <Card>
          <Table columns={columns} data={tableData} />
        </Card>
      )}

      {/* Compliance Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <h2>{selected.title}</h2>

            <p><strong>Category:</strong> {selected.category}</p>
            <p><strong>Severity:</strong> {selected.severity}</p>
            <p><strong>Reported By:</strong> {selected.reportedBy}</p>
            <p><strong>Status:</strong> {selected.status}</p>
            <p><strong>Description:</strong> {selected.description}</p>

            {selected.status !== "resolved" && (
              <div style={{ marginTop: "20px" }}>
                <Button variant="success" onClick={() => resolveRecord(selected.id)}>
                  Mark Resolved
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
    </RBACModuleGuard>
  );
}
