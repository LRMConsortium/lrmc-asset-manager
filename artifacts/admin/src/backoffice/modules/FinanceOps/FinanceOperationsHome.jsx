import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Button from "../../../shared/components/Button";
import Modal from "../../../shared/components/Modal";
import Input from "../../../shared/components/Input";

export default function FinanceOperationsHome() {
  const [operations, setOperations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState(null);

  // Load finance operations
  const loadOperations = async () => {
    try {
      setLoading(true);
      const data = await apiClient("backoffice/finance/operations");
      setOperations(data.operations || []);
    } catch (err) {
      console.error("Failed to load finance operations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOperations();
  }, []);

  // Approve payout
  const approvePayout = async (id) => {
    await apiClient(`backoffice/finance/${id}/approve`, "POST");
    loadOperations();
    setSelected(null);
  };

  // Reject payout
  const rejectPayout = async (id) => {
    await apiClient(`backoffice/finance/${id}/reject`, "POST");
    loadOperations();
    setSelected(null);
  };

  // Create new operation
  const createOperation = async () => {
    const type = prompt("Enter operation type (payout, payroll, transfer):");
    if (!type) return;

    await apiClient("backoffice/finance/create", "POST", { type });
    loadOperations();
  };

  const columns = [
    { key: "type", label: "Type" },
    { key: "amount", label: "Amount" },
    { key: "currency", label: "Currency" },
    { key: "recipient", label: "Recipient" },
    { key: "status", label: "Status" },
    { key: "actions", label: "Actions" }
  ];

  const filteredOps = operations.filter((op) =>
    op.type.toLowerCase().includes(filter.toLowerCase())
  );

  const tableData = filteredOps.map((op) => ({
    type: op.type,
    amount: op.amount,
    currency: op.currency,
    recipient: op.recipient,
    status: op.status,
    actions: (
      <Button
        variant="neutral"
        onClick={() => setSelected(op)}
        style={{ padding: "6px 10px" }}
      >
        Manage
      </Button>
    )
  }));

  return (
    <div>
      <h1>Finance Operations</h1>
      <p>Manage payouts, payroll, treasury transfers, and internal financial workflows.</p>

      <Button variant="primary" onClick={createOperation}>
        + Create Operation
      </Button>

      <Card>
        <Input
          label="Search Operations"
          value={filter}
          onChange={setFilter}
          placeholder="Type an operation type..."
        />
      </Card>

      {loading ? (
        <p>Loading operations...</p>
      ) : (
        <Card>
          <Table columns={columns} data={tableData} />
        </Card>
      )}

      {/* Operation Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <h2>{selected.type}</h2>

            <p><strong>Amount:</strong> {selected.amount} {selected.currency}</p>
            <p><strong>Recipient:</strong> {selected.recipient}</p>
            <p><strong>Status:</strong> {selected.status}</p>
            <p><strong>Description:</strong> {selected.description}</p>

            <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
              <Button variant="success" onClick={() => approvePayout(selected.id)}>
                Approve
              </Button>

              <Button variant="danger" onClick={() => rejectPayout(selected.id)}>
                Reject
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
