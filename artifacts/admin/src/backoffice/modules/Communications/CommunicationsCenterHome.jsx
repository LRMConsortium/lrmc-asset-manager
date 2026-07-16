import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Button from "../../../shared/components/Button";
import Modal from "../../../shared/components/Modal";
import Input from "../../../shared/components/Input";

export default function CommunicationsCenterHome() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState(null);

  const [newSubject, setNewSubject] = useState("");
  const [newBody, setNewBody] = useState("");

  // Load communications
  const loadMessages = async () => {
    try {
      setLoading(true);
      const data = await apiClient("backoffice/communications");
      setMessages(data.messages || []);
    } catch (err) {
      console.error("Failed to load communications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, []);

  // Send announcement
  const sendAnnouncement = async () => {
    if (!newSubject || !newBody) return;

    await apiClient("backoffice/communications/send", "POST", {
      subject: newSubject,
      body: newBody
    });

    setNewSubject("");
    setNewBody("");
    loadMessages();
  };

  const columns = [
    { key: "subject", label: "Subject" },
    { key: "type", label: "Type" },
    { key: "sentBy", label: "Sent By" },
    { key: "sentAt", label: "Sent At" },
    { key: "actions", label: "Actions" }
  ];

  const filteredMessages = messages.filter((m) =>
    m.subject.toLowerCase().includes(filter.toLowerCase())
  );

  const tableData = filteredMessages.map((m) => ({
    subject: m.subject,
    type: m.type,
    sentBy: m.sentBy,
    sentAt: m.sentAt,
    actions: (
      <Button
        variant="neutral"
        onClick={() => setSelected(m)}
        style={{ padding: "6px 10px" }}
      >
        View
      </Button>
    )
  }));

  return (
    <div>
      <h1>Communications Center</h1>
      <p>Send announcements, email broadcasts, SMS notifications, and internal communications.</p>

      {/* Create Announcement */}
      <Card>
        <Input
          label="Announcement Subject"
          value={newSubject}
          onChange={setNewSubject}
          placeholder="Enter subject..."
        />

        <Input
          label="Message Body"
          value={newBody}
          onChange={setNewBody}
          placeholder="Enter message..."
          multiline
        />

        <Button
          variant="primary"
          style={{ marginTop: "10px" }}
          onClick={sendAnnouncement}
        >
          Send Announcement
        </Button>
      </Card>

      {/* Filter */}
      <Card>
        <Input
          label="Search Communications"
          value={filter}
          onChange={setFilter}
          placeholder="Type a subject..."
        />
      </Card>

      {/* Communications Table */}
      {loading ? (
        <p>Loading communications...</p>
      ) : (
        <Card>
          <Table columns={columns} data={tableData} />
        </Card>
      )}

      {/* Message Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <h2>{selected.subject}</h2>
            <p><strong>Type:</strong> {selected.type}</p>
            <p><strong>Sent By:</strong> {selected.sentBy}</p>
            <p><strong>Sent At:</strong> {selected.sentAt}</p>

            <p style={{ marginTop: "20px" }}>
              {selected.body}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}
