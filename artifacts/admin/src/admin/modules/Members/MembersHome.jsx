import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Button from "../../../shared/components/Button";
import Modal from "../../../shared/components/Modal";
import Input from "../../../shared/components/Input";

export default function MembersHome() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("");

  // Fetch members from API
  const loadMembers = async () => {
    try {
      setLoading(true);
      const data = await apiClient("members");
      setMembers(data.members || []);
    } catch (err) {
      console.error("Failed to load members:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, []);

  // Approve member
  const approveMember = async (id) => {
    await apiClient(`members/${id}/approve`, "POST");
    loadMembers();
    setSelected(null);
  };

  // Suspend member
  const suspendMember = async (id) => {
    await apiClient(`members/${id}/suspend`, "POST");
    loadMembers();
    setSelected(null);
  };

  const columns = [
    { key: "name", label: "Name" },
    { key: "email", label: "Email" },
    { key: "status", label: "Status" },
    { key: "region", label: "Region" },
    { key: "actions", label: "Actions" }
  ];

  const filteredMembers = members.filter((m) =>
    m.name.toLowerCase().includes(filter.toLowerCase())
  );

  const tableData = filteredMembers.map((m) => ({
    name: m.name,
    email: m.email,
    status: m.status,
    region: m.region,
    actions: (
      <Button
        variant="neutral"
        onClick={() => setSelected(m)}
        style={{ padding: "6px 10px" }}
      >
        Manage
      </Button>
    )
  }));

  return (
    <div>
      <h1>Members</h1>
      <p>Manage approvals, suspensions, terminations, tiers, and regional segmentation.</p>

      <Card>
        <Input
          label="Search Members"
          value={filter}
          onChange={setFilter}
          placeholder="Type a name..."
        />
      </Card>

      {loading ? (
        <p>Loading members...</p>
      ) : (
        <Card>
          <Table columns={columns} data={tableData} />
        </Card>
      )}

      {/* Member Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <h2>{selected.name}</h2>
            <p>Email: {selected.email}</p>
            <p>Status: {selected.status}</p>
            <p>Region: {selected.region}</p>

            <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
              <Button
                variant="success"
                onClick={() => approveMember(selected.id)}
              >
                Approve
              </Button>

              <Button
                variant="danger"
                onClick={() => suspendMember(selected.id)}
              >
                Suspend
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
