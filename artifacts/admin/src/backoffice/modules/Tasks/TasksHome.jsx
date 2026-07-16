import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Button from "../../../shared/components/Button";
import Modal from "../../../shared/components/Modal";
import Input from "../../../shared/components/Input";

export default function TasksHome() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [selected, setSelected] = useState(null);

  // Load tasks
  const loadTasks = async () => {
    try {
      setLoading(true);
      const data = await apiClient("backoffice/tasks");
      setTasks(data.tasks || []);
    } catch (err) {
      console.error("Failed to load tasks:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  // Assign task
  const assignTask = async (id, staff) => {
    await apiClient(`backoffice/tasks/${id}/assign`, "POST", { staff });
    loadTasks();
    setSelected(null);
  };

  // Mark task complete
  const completeTask = async (id) => {
    await apiClient(`backoffice/tasks/${id}/complete`, "POST");
    loadTasks();
    setSelected(null);
  };

  const columns = [
    { key: "title", label: "Task" },
    { key: "member", label: "Member" },
    { key: "type", label: "Type" },
    { key: "assignedTo", label: "Assigned To" },
    { key: "status", label: "Status" },
    { key: "actions", label: "Actions" }
  ];

  const filteredTasks = tasks.filter((t) =>
    t.title.toLowerCase().includes(filter.toLowerCase())
  );

  const tableData = filteredTasks.map((t) => ({
    title: t.title,
    member: t.member || "N/A",
    type: t.type,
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
      <h1>Tasks</h1>
      <p>Manage workflow, assignments, documents, and internal operations.</p>

      {/* Filters */}
      <Card>
        <Input
          label="Search Tasks"
          value={filter}
          onChange={setFilter}
          placeholder="Type a task name..."
        />
      </Card>

      {/* Tasks Table */}
      {loading ? (
        <p>Loading tasks...</p>
      ) : (
        <Card>
          <Table columns={columns} data={tableData} />
        </Card>
      )}

      {/* Task Modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)}>
        {selected && (
          <div>
            <h2>{selected.title}</h2>

            <p><strong>Member:</strong> {selected.member || "N/A"}</p>
            <p><strong>Type:</strong> {selected.type}</p>
            <p><strong>Status:</strong> {selected.status}</p>
            <p><strong>Assigned To:</strong> {selected.assignedTo || "Unassigned"}</p>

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
                onClick={() => assignTask(selected.id, selected.assignTarget)}
              >
                Assign Task
              </Button>
            </div>

            {/* Complete */}
            {selected.status !== "completed" && (
              <div style={{ marginTop: "20px" }}>
                <Button variant="success" onClick={() => completeTask(selected.id)}>
                  Mark Complete
                </Button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
