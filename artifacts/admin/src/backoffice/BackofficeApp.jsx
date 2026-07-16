import { Routes, Route } from "react-router-dom";
import BackofficeLayout from "./layout/BackofficeLayout";

// Module placeholders
import TasksHome from "./modules/Tasks/TasksHome";
import DocumentsHome from "./modules/Documents/DocumentsHome";
import CasesHome from "./modules/Cases/CasesHome";
import WorkflowsHome from "./modules/Workflows/WorkflowsHome";
import SupportHome from "./modules/Support/SupportHome";

export default function BackofficeApp() {
  return (
    <BackofficeLayout>
      <Routes>
        <Route path="tasks" element={<TasksHome />} />
        <Route path="documents" element={<DocumentsHome />} />
        <Route path="cases" element={<CasesHome />} />
        <Route path="workflows" element={<WorkflowsHome />} />
        <Route path="support" element={<SupportHome />} />

        {/* Default */}
        <Route path="*" element={<TasksHome />} />
      </Routes>
    </BackofficeLayout>
  );
}
