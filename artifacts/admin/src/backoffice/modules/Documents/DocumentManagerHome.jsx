import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Button from "../../../shared/components/Button";
import Modal from "../../../shared/components/Modal";
import Input from "../../../shared/components/Input";

export default function DocumentManagerHome() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState(null);
  const [uploadFile, setUploadFile] = useState(null);

  // Load documents
  const loadDocuments = async () => {
    try {
      setLoading(true);
      const data = await apiClient("backoffice/documents");
      setDocuments(data.documents || []);
    } catch (err) {
      console.error("Failed to load documents:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  // Upload document
  const uploadDocument = async () => {
    if (!uploadFile) return;

    const formData = new FormData();
    formData.append("file", uploadFile);

    await apiClient("backoffice/documents/upload", "POST", formData);
    setUploadFile(null);
    loadDocuments();
  };

  // Approve document
  const approveDocument = async (id) => {
    await apiClient(`backoffice/documents/${id}/approve`, "POST");
    loadDocuments();
    setSelected(null);
  };

  // Reject document
  const rejectDocument = async (id) => {
    await apiClient(`backoffice/documents/${id}/reject`, "POST");
    loadDocuments();
    setSelected(null);
  };

  const columns = [
    { key: "name", label: "Document" },
    { key: "uploadedBy", label: "Uploaded By" },
    { key: "type", label: "Type" },
    { key: "status", label: "Status" },
    { key: "actions", label: "Actions" }
  ];

  const filteredDocs = documents.filter((d) =>
    d.name.toLowerCase().includes(filter.toLowerCase())
  );

  const tableData = filteredDocs.map((d) => ({
    name: d.name,
    uploadedBy: d.uploadedBy,
    type: d.type,
    status: d.status,
    actions: (
      <Button
        variant="neutral"
        onClick={() => setSelected(d)}
        style={{ padding: "6px 10px" }}
      >
        Manage
      </Button>
    )
  }));

  return (
    <div>
      <h1>Document Manager</h1>
      <p>Upload, review, approve, reject, and manage internal LRMC documents.</p>

      {/* Upload */}
      <Card>
        <Input
          type="file"
          label="Upload Document"
          onChange={(file) => setUploadFile(file)}
        />
        <Button
          variant="primary"
          style={{ marginTop: "10px" }}
          onClick={uploadDocument}
        >
          Upload
        </Button>
      </Card>

      {/* Filter */}
      <Card>
        <Input
          label="Search Documents"
          value={filter}
          onChange={setFilter}
          placeholder="Type a document name..."
        />
      </Card>

      {/* Documents Table */}
      {loading ? (
        <p>Loading documents...</p>
      ) : (
        <Card>
          <Table columns={columns} data={tableData} />
        </Card>
      )}

      {/* Document Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <h2>{selected.name}</h2>

            <p><strong>Uploaded By:</strong> {selected.uploadedBy}</p>
            <p><strong>Type:</strong> {selected.type}</p>
            <p><strong>Status:</strong> {selected.status}</p>

            <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
              <Button variant="success" onClick={() => approveDocument(selected.id)}>
                Approve
              </Button>

              <Button variant="danger" onClick={() => rejectDocument(selected.id)}>
                Reject
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
