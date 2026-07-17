import { Routes, Route } from "react-router-dom";
import BackofficeLayout from "./layout/BackofficeLayout";

import TasksHome from "./modules/Tasks/TasksHome";
import DocumentManagerHome from "./modules/Documents/DocumentManagerHome";
import CasesHome from "./modules/Cases/CasesHome";
import WorkflowsHome from "./modules/Workflows/WorkflowsHome";
import SupportCenterHome from "./modules/Support/SupportCenterHome";
import ProductCatalogHome from "./modules/ProductCatalog/ProductCatalogHome";
import CommunicationsCenterHome from "./modules/Communications/CommunicationsCenterHome";
import HRHome from "./modules/HR/HRHome";
import FinanceOperationsHome from "./modules/FinanceOps/FinanceOperationsHome";
import ComplianceCenterHome from "./modules/Compliance/ComplianceCenterHome";
import AnalyticsHome from "./modules/Analytics/AnalyticsHome";
import SystemLogsHome from "./modules/SystemLogs/SystemLogsHome";
import SettingsHome from "./modules/Settings/SettingsHome";
import BrandingHome from "./modules/Branding/BrandingHome";
import RBACPermissionsEditor from "./modules/RBAC/RBACPermissionsEditor";

export default function BackofficeApp() {
  return (
    <BackofficeLayout>
      <Routes>
        <Route path="tasks" element={<TasksHome />} />
        <Route path="documents" element={<DocumentManagerHome />} />
        <Route path="cases" element={<CasesHome />} />
        <Route path="workflows" element={<WorkflowsHome />} />
        <Route path="support" element={<SupportCenterHome />} />
        <Route path="products" element={<ProductCatalogHome />} />
        <Route path="communications" element={<CommunicationsCenterHome />} />
        <Route path="hr" element={<HRHome />} />
        <Route path="finance" element={<FinanceOperationsHome />} />
        <Route path="compliance" element={<ComplianceCenterHome />} />
        <Route path="analytics" element={<AnalyticsHome />} />
        <Route path="system-logs" element={<SystemLogsHome />} />
        <Route path="settings" element={<SettingsHome />} />
        <Route path="branding" element={<BrandingHome />} />
        <Route path="rbac" element={<RBACPermissionsEditor />} />

        {/* Default */}
        <Route path="*" element={<TasksHome />} />
      </Routes>
    </BackofficeLayout>
  );
}
