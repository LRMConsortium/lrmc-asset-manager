import { Switch, Route } from "wouter";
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
      <Switch>
        <Route path="/backoffice/control/tasks" component={TasksHome} />
        <Route path="/backoffice/control/documents" component={DocumentManagerHome} />
        <Route path="/backoffice/control/cases" component={CasesHome} />
        <Route path="/backoffice/control/workflows" component={WorkflowsHome} />
        <Route path="/backoffice/control/support" component={SupportCenterHome} />
        <Route path="/backoffice/control/products" component={ProductCatalogHome} />
        <Route path="/backoffice/control/communications" component={CommunicationsCenterHome} />
        <Route path="/backoffice/control/hr" component={HRHome} />
        <Route path="/backoffice/control/finance" component={FinanceOperationsHome} />
        <Route path="/backoffice/control/compliance" component={ComplianceCenterHome} />
        <Route path="/backoffice/control/analytics" component={AnalyticsHome} />
        <Route path="/backoffice/control/system-logs" component={SystemLogsHome} />
        <Route path="/backoffice/control/settings" component={SettingsHome} />
        <Route path="/backoffice/control/branding" component={BrandingHome} />
        <Route path="/backoffice/control/rbac" component={RBACPermissionsEditor} />

        {/* Default */}
        <Route component={TasksHome} />
      </Switch>
    </BackofficeLayout>
  );
}
