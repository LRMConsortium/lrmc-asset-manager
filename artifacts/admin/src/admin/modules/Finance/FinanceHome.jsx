import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Button from "../../../shared/components/Button";
import Modal from "../../../shared/components/Modal";
import Input from "../../../shared/components/Input";

export default function FinanceHome() {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState(null);

  // Load finance summary + transactions
  const loadFinance = async () => {
    try {
      setLoading(true);

      const financeData = await apiClient("finance/summary");
      const txData = await apiClient("finance/transactions");

      setSummary(financeData);
      setTransactions(txData.transactions || []);
    } catch (err) {
      console.error("Finance load error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFinance();
  }, []);

  // Refund workflow
  const issueRefund = async (id) => {
    try {
      await apiClient(`finance/transactions/${id}/refund`, "POST");
      loadFinance();
      setSelected(null);
    } catch (err) {
      console.error("Refund failed:", err);
    }
  };

  const columns = [
    { key: "member", label: "Member" },
    { key: "amount", label: "Amount" },
    { key: "type", label: "Type" },
    { key: "date", label: "Date" },
    { key: "status", label: "Status" },
    { key: "actions", label: "Actions" }
  ];

  const filteredTx = transactions.filter((t) =>
    t.member.toLowerCase().includes(filter.toLowerCase())
  );

  const tableData = filteredTx.map((t) => ({
    member: t.member,
    amount: `${t.amount} ${t.currency}`,
    type: t.type,
    date: t.date,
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
      <h1>Finance</h1>
      <p>Control payments, refunds, subscription cycles, revenue analytics, and regional pricing.</p>

      {/* Summary */}
      {loading ? (
        <p>Loading finance data...</p>
      ) : (
        <Card>
          <h2>Revenue Summary</h2>
          <p>Total Revenue: {summary?.totalRevenue} {summary?.currency}</p>
          <p>Active Subscriptions: {summary?.activeSubscriptions}</p>
          <p>Pending Refunds: {summary?.pendingRefunds}</p>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <Input
          label="Search Transactions"
          value={filter}
          onChange={setFilter}
          placeholder="Type a member name..."
        />
      </Card>

      {/* Transactions Table */}
      <Card>
        <Table columns={columns} data={tableData} />
      </Card>

      {/* Transaction Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <h2>Transaction Details</h2>
            <p><strong>Member:</strong> {selected.member}</p>
            <p><strong>Amount:</strong> {selected.amount} {selected.currency}</p>
            <p><strong>Type:</strong> {selected.type}</p>
            <p><strong>Date:</strong> {selected.date}</p>
            <p><strong>Status:</strong> {selected.status}</p>

            {selected.status === "completed" && (
              <div style={{ marginTop: "20px" }}>
                <Button
                  variant="danger"
                  onClick={() => issueRefund(selected.id)}
                >
                  Issue Refund
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
