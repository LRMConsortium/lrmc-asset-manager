import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import RBACModuleGuard from "../../../rbac/RBACModuleGuard";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Button from "../../../shared/components/Button";
import Modal from "../../../shared/components/Modal";
import Input from "../../../shared/components/Input";

export default function HRHome() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState(null);

  // Load staff
  const loadStaff = async () => {
    try {
      setLoading(true);
      const data = await apiClient("backoffice/hr/staff");
      setStaff(data.staff || []);
    } catch (err) {
      console.error("Failed to load staff:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  // Create staff member
  const createStaff = async () => {
    const email = prompt("Enter staff email:");
    if (!email) return;

    await apiClient("backoffice/hr/create", "POST", { email });
    loadStaff();
  };

  // Update staff field
  const updateStaff = async (id, field, value) => {
    await apiClient(`backoffice/hr/${id}/update`, "POST", { field, value });
    loadStaff();
  };

  // Activate staff
  const activateStaff = async (id) => {
    await apiClient(`backoffice/hr/${id}/activate`, "POST");
    loadStaff();
  };

  // Deactivate staff
  const deactivateStaff = async (id) => {
    await apiClient(`backoffice/hr/${id}/deactivate`, "POST");
    loadStaff();
  };

  const columns = [
    { key: "email", label: "Email" },
    { key: "role", label: "Role" },
    { key: "department", label: "Department" },
    { key: "status", label: "Status" },
    { key: "actions", label: "Actions" }
  ];

  const filteredStaff = staff.filter((s) =>
    s.email.toLowerCase().includes(filter.toLowerCase())
  );

  const tableData = filteredStaff.map((s) => ({
    email: s.email,
    role: s.role,
    department: s.department || "N/A",
    status: s.status,
    actions: (
      <Button
        variant="neutral"
        onClick={() => setSelected(s)}
        style={{ padding: "6px 10px" }}
      >
        Manage
      </Button>
    )
  }));

  return (
    <RBACModuleGuard allow="manage_staff">
    <div>
      <h1>Human Resources</h1>
      <p>Manage staff profiles, roles, permissions, and onboarding.</p>

      <Button variant="primary" onClick={createStaff}>
        + Add Staff Member
      </Button>

      <Card>
        <Input
          label="Search Staff"
          value={filter}
          onChange={setFilter}
          placeholder="Type an email..."
        />
      </Card>

      {loading ? (
        <p>Loading staff...</p>
      ) : (
        <Card>
          <Table columns={columns} data={tableData} />
        </Card>
      )}

      {/* Staff Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <h2>{selected.email}</h2>

            <p><strong>Role:</strong> {selected.role}</p>
            <p><strong>Department:</strong> {selected.department || "N/A"}</p>
            <p><strong>Status:</strong> {selected.status}</p>

            {/* Update Role */}
            <div style={{ marginTop: "20px" }}>
              <Input
                label="Update Role"
                placeholder="admin, founder, executive, staff"
                onChange={(val) => (selected.roleTarget = val)}
              />
              <Button
                variant="primary"
                style={{ marginTop: "10px" }}
                onClick={() => updateStaff(selected.id, "role", selected.roleTarget)}
              >
                Update Role
              </Button>
            </div>

            {/* Update Department */}
            <div style={{ marginTop: "20px" }}>
              <Input
                label="Update Department"
                placeholder="Finance, Marketplace, Support, HR"
                onChange={(val) => (selected.departmentTarget = val)}
              />
              <Button
                variant="primary"
                style={{ marginTop: "10px" }}
                onClick={() =>
                  updateStaff(selected.id, "department", selected.departmentTarget)
                }
              >
                Update Department
              </Button>
            </div>

            {/* Activate / Deactivate */}
            <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
              <Button variant="success" onClick={() => activateStaff(selected.id)}>
                Activate
              </Button>

              <Button variant="danger" onClick={() => deactivateStaff(selected.id)}>
                Deactivate
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
    </RBACModuleGuard>
  );
}
