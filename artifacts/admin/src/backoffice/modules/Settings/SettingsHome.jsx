import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Button from "../../../shared/components/Button";
import Modal from "../../../shared/components/Modal";
import Input from "../../../shared/components/Input";

export default function SettingsHome() {
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("");

  // Load settings
  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await apiClient("backoffice/settings");
      setSettings(data.settings || []);
    } catch (err) {
      console.error("Failed to load settings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  // Update setting
  const updateSetting = async (id, value) => {
    await apiClient(`backoffice/settings/${id}/update`, "POST", { value });
    loadSettings();
    setSelected(null);
  };

  const columns = [
    { key: "key", label: "Setting" },
    { key: "value", label: "Value" },
    { key: "category", label: "Category" },
    { key: "actions", label: "Actions" }
  ];

  const filteredSettings = settings.filter((s) =>
    s.key.toLowerCase().includes(filter.toLowerCase())
  );

  const tableData = filteredSettings.map((s) => ({
    key: s.key,
    value: s.value,
    category: s.category,
    actions: (
      <Button
        variant="neutral"
        onClick={() => setSelected(s)}
        style={{ padding: "6px 10px" }}
      >
        Edit
      </Button>
    )
  }));

  return (
    <div>
      <h1>Settings & Configuration</h1>
      <p>Manage system settings, platform configuration, permissions, and operational controls.</p>

      {/* Filter */}
      <Card>
        <Input
          label="Search Settings"
          value={filter}
          onChange={setFilter}
          placeholder="Type a setting name..."
        />
      </Card>

      {/* Settings Table */}
      {loading ? (
        <p>Loading settings...</p>
      ) : (
        <Card>
          <Table columns={columns} data={tableData} />
        </Card>
      )}

      {/* Edit Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <h2>Edit Setting</h2>

            <p><strong>Setting:</strong> {selected.key}</p>
            <p><strong>Category:</strong> {selected.category}</p>

            <Input
              label="New Value"
              defaultValue={selected.value}
              onChange={(val) => (selected.newValue = val)}
            />

            <Button
              variant="primary"
              style={{ marginTop: "20px" }}
              onClick={() => updateSetting(selected.id, selected.newValue)}
            >
              Save Changes
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
