import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Button from "../../../shared/components/Button";
import Modal from "../../../shared/components/Modal";
import Input from "../../../shared/components/Input";

export default function SupportCenterHome() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState(null);

  // Load support tickets
  const loadTickets = async () => {
    try {
      setLoading(true);
      const data = await apiClient("backoffice/support");
      setTickets(data.tickets || []);
    } catch (err) {
      console.error("Failed to load support tickets:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  // Assign ticket
  const assignTicket = async (id, staff) => {
    await apiClient(`backoffice/support/${id}/assign`, "POST", { staff });
    loadTickets();
    setSelected(null);
  };

  // Mark ticket resolved
  const resolveTicket = async (id) => {
    await apiClient(`backoffice/support/${id}/resolve`, "POST");
    loadTickets();
    setSelected(null);
  };

  // Escalate to Case
  const escalateToCase = async (id) => {
    await apiClient(`backoffice/support/${id}/escalate`, "POST");
    loadTickets();
    setSelected(null);
  };

  const columns = [
    { key: "subject", label: "Subject" },
    { key: "member", label: "Member" },
    { key: "category", label: "Category" },
    { key: "priority", label: "Priority" },
    { key: "assignedTo", label: "Assigned To" },
    { key: "status", label: "Status" },
    { key: "actions", label: "Actions" }
  ];

  const filteredTickets = tickets.filter((t) =>
    t.subject.toLowerCase().includes(filter.toLowerCase())
  );

  const tableData = filteredTickets.map((t) => ({
    subject: t.subject,
    member: t.member || "N/A",
    category: t.category,
    priority: t.priority,
    assignedTo: t.assignedTo || "Unassigned",
    status: t.status,
    actions: (
      <Button
        variant="neutral"
        onClick={() => setSelected(t)}
        style={{ padding: "6px 10px" }}
      >
        Manage
      </Button>
    )
  }));

  return (
    <div>
      <h1>Support Center</h1>
      <p>Unified inbox for member support, marketplace issues, finance questions, and internal inquiries.</p>

      {/* Filters */}
      <Card>
        <Input
          label="Search Tickets"
          value={filter}
          onChange={setFilter}
          placeholder="Type a subject..."
        />
      </Card>

      {/* Tickets Table */}
      {loading ? (
        <p>Loading tickets...</p>
      ) : (
        <Card>
          <Table columns={columns} data={tableData} />
        </Card>
      )}

      {/* Ticket Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <h2>{selected.subject}</h2>

            <p><strong>Member:</strong> {selected.member || "N/A"}</p>
            <p><strong>Category:</strong> {selected.category}</p>
            <p><strong>Priority:</strong> {selected.priority}</p>
            <p><strong>Status:</strong> {selected.status}</p>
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
                onClick={() => assignTicket(selected.id, selected.assignTarget)}
              >
                Assign Ticket
              </Button>
            </div>

            {/* Resolve */}
            {selected.status !== "resolved" && (
              <div style={{ marginTop: "20px" }}>
                <Button variant="success" onClick={() => resolveTicket(selected.id)}>
                  Mark Resolved
                </Button>
              </div>
            )}

            {/* Escalate */}
            <div style={{ marginTop: "20px" }}>
              <Button variant="danger" onClick={() => escalateToCase(selected.id)}>
                Escalate to Case
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
