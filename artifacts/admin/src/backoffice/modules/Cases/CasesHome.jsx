import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Button from "../../../shared/components/Button";
import Modal from "../../../shared/components/Modal";
import Input from "../../../shared/components/Input";

export default function CasesHome() {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState(null);

  // Load cases
  const loadCases = async () => {
    try {
      setLoading(true);
      const data = await apiClient("backoffice/cases");
      setCases(data.cases || []);
    } catch (err) {
      console.error("Failed to load cases:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCases();
  }, []);

  // Assign case
  const assignCase = async (id, staff) => {
    await apiClient(`backoffice/cases/${id}/assign`, "POST", { staff });
    loadCases();
    setSelected(null);
  };

  // Resolve case
  const resolveCase = async (id) => {
    await apiClient(`backoffice/cases/${id}/resolve`, "POST");
    loadCases();
    setSelected(null);
  };

  const columns = [
    { key: "title", label: "Case" },
    { key: "member", label: "Member" },
    { key: "type", label: "Type" },
    { key: "priority", label: "Priority" },
    { key: "assignedTo", label: "Assigned To" },
    { key: "status", label: "Status" },
    { key: "actions", label: "Actions" }
  ];

  const filteredCases = cases.filter((c) =>
    c.title.toLowerCase().includes(filter.toLowerCase())
  );

  const tableData = filteredCases.map((c) => ({
    title: c.title,
    member: c.member || "N/A",
    type: c.type,
    priority: c.priority,
    assignedTo: c.assignedTo || "Unassigned",
    status: c.status,
    actions: (
      <Button
        variant="neutral"
        onClick={() => setSelected(c)}
        style={{ padding: "6px 10px" }}
      >
        Manage
      </Button>
    )
  }));

  return (
    <div>
      <h1>Cases</h1>
      <p>Manage escalations, disputes, compliance issues, and internal investigations.</p>

      {/* Filters */}
      <Card>
        <Input
          label="Search Cases"
          value={filter}
          onChange={setFilter}
          placeholder="Type a case name..."
        />
      </Card>

      {/* Cases Table */}
      {loading ? (
        <p>Loading cases...</p>
      ) : (
        <Card>
          <Table columns={columns} data={tableData} />
        </Card>
      )}

      {/* Case Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <h2>{selected.title}</h2>

            <p><strong>Member:</strong> {selected.member || "N/A"}</p>
            <p><strong>Type:</strong> {selected.type}</p>
            <p><strong>Priority:</strong> {selected.priority}</p>
            <p><strong>Status:</strong> {selected.status}</p>
            <p><strong>Assigned To:</strong> {selected.assignedTo || "Unassigned"}</p>
            <p><strong>Description:</strong> {selected.description}</p>

            {/* Assignment */}
            <div style={{ marginTop: "20px" }}>
              <Input
                label="Assign to Staff"
                placeholder="Enter staff name..."
                onChange={(val) => (selected.assignTarget = val)}
              />
              <Button
                variant="primary"
                style={{ marginTop: "10px" }}
                onClick={() => assignCase(selected.id, selected.assignTarget)}
              >
                Assign Case
              </Button>
            </div>

            {/* Resolve */}
            {selected.status !== "resolved" && (
              <div style={{ marginTop: "20px" }}>
                <Button variant="success" onClick={() => resolveCase(selected.id)}>
                  Mark Resolved
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
