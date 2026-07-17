import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Button from "../../../shared/components/Button";
import Modal from "../../../shared/components/Modal";
import Input from "../../../shared/components/Input";

export default function RBACPermissionsEditor() {
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [matrix, setMatrix] = useState({});
  const [loading, setLoading] = useState(true);

  const [selectedRole, setSelectedRole] = useState(null);
  const [selectedPermission, setSelectedPermission] = useState(null);

  const [newRole, setNewRole] = useState("");
  const [newPermission, setNewPermission] = useState("");

  const loadRBAC = async () => {
    try {
      setLoading(true);
      const data = await apiClient("backoffice/rbac");

      setRoles(data.roles || []);
      setPermissions(data.permissions || []);
      setMatrix(data.matrix || {});
    } catch (err) {
      console.error("Failed to load RBAC:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRBAC();
  }, []);

  const addRole = async () => {
    if (!newRole) return;
    await apiClient("backoffice/rbac/role/create", "POST", { role: newRole });
    setNewRole("");
    loadRBAC();
  };

  const addPermission = async () => {
    if (!newPermission) return;
    await apiClient("backoffice/rbac/permission/create", "POST", { permission: newPermission });
    setNewPermission("");
    loadRBAC();
  };

  const grantPermission = async (role, permission) => {
    await apiClient("backoffice/rbac/grant", "POST", { role, permission });
    loadRBAC();
  };

  const revokePermission = async (role, permission) => {
    await apiClient("backoffice/rbac/revoke", "POST", { role, permission });
    loadRBAC();
  };

  const columns = [
    { key: "role", label: "Role" },
    ...permissions.map((p) => ({ key: p, label: p }))
  ];

  const tableData = roles.map((role) => {
    const row = { role };

    permissions.forEach((perm) => {
      const hasPerm = matrix[role]?.includes(perm);

      row[perm] = (
        <Button
          variant={hasPerm ? "danger" : "success"}
          onClick={() =>
            hasPerm ? revokePermission(role, perm) : grantPermission(role, perm)
          }
          style={{ padding: "4px 8px", fontSize: "12px" }}
        >
          {hasPerm ? "Revoke" : "Grant"}
        </Button>
      );
    });

    return row;
  });

  return (
    <div>
      <h1>RBAC Permissions Editor</h1>
      <p>Manage roles, permissions, and access control across LRMC.</p>

      {/* Add Role */}
      <Card>
        <Input
          label="Add New Role"
          value={newRole}
          onChange={setNewRole}
          placeholder="founder, executive, staff, etc."
        />
        <Button variant="primary" onClick={addRole} style={{ marginTop: "10px" }}>
          Add Role
        </Button>
      </Card>

      {/* Add Permission */}
      <Card>
        <Input
          label="Add New Permission"
          value={newPermission}
          onChange={setNewPermission}
          placeholder="view_finance, edit_marketplace, etc."
        />
        <Button variant="primary" onClick={addPermission} style={{ marginTop: "10px" }}>
          Add Permission
        </Button>
      </Card>

      {/* RBAC Matrix */}
      {loading ? (
        <p>Loading RBAC...</p>
      ) : (
        <Card>
          <Table columns={columns} data={tableData} />
        </Card>
      )}
    </div>
  );
}
