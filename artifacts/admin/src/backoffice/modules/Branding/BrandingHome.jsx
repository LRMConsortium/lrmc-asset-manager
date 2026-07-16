import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Button from "../../../shared/components/Button";
import Modal from "../../../shared/components/Modal";
import Input from "../../../shared/components/Input";

export default function BrandingHome() {
  const [branding, setBranding] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const loadBranding = async () => {
    try {
      setLoading(true);
      const data = await apiClient("backoffice/branding");
      setBranding(data.branding || []);
    } catch (err) {
      console.error("Failed to load branding settings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBranding();
  }, []);

  const updateBranding = async (id, value) => {
    await apiClient(`backoffice/branding/${id}/update`, "POST", { value });
    loadBranding();
    setSelected(null);
  };

  const columns = [
    { key: "key", label: "Element" },
    { key: "value", label: "Current Value" },
    { key: "category", label: "Category" },
    { key: "actions", label: "Actions" }
  ];

  const tableData = branding.map((b) => ({
    key: b.key,
    value: b.value,
    category: b.category,
    actions: (
      <Button
        variant="neutral"
        onClick={() => setSelected(b)}
        style={{ padding: "6px 10px" }}
      >
        Edit
      </Button>
    )
  }));

  return (
    <div>
      <h1>Branding Controls</h1>
      <p>Manage logos, colors, typography, and public-facing LRMC identity.</p>

      {loading ? (
        <p>Loading branding settings...</p>
      ) : (
        <Card>
          <Table columns={columns} data={tableData} />
        </Card>
      )}

      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <h2>Edit Branding Element</h2>
            <p><strong>Element:</strong> {selected.key}</p>
            <p><strong>Category:</strong> {selected.category}</p>

            <Input
              label="New Value"
              defaultValue={selected.value}
              onChange={(val) => (selected.newValue = val)}
            />

            <Button
              variant="primary"
              style={{ marginTop: "20px" }}
              onClick={() => updateBranding(selected.id, selected.newValue)}
            >
              Save Changes
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
