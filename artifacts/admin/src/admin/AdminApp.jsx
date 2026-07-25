import { Switch, Route } from "wouter";
import AdminLayout from "./layout/AdminLayout";

// Module placeholders
import MembersHome from "./modules/Members/MembersHome";
import FinanceHome from "./modules/Finance/FinanceHome";
import MarketplaceHome from "./modules/Marketplace/MarketplaceHome";
import BackOfficeHome from "./modules/BackOffice/BackOfficeHome";
import CommunicationsHome from "./modules/Communications/CommunicationsHome";
import SecurityHome from "./modules/Security/SecurityHome";
import ContentHome from "./modules/Content/ContentHome";
import AnalyticsHome from "./modules/Analytics/AnalyticsHome";
import SystemHome from "./modules/System/SystemHome";
import GovernanceHome from "./modules/Governance/GovernanceHome";
import RegionControlHome from "./modules/RegionControl/RegionControlHome";

export default function AdminApp() {
  return (
    <AdminLayout>
      <Switch>
        <Route path="/admin/control/members" component={MembersHome} />
        <Route path="/admin/control/finance" component={FinanceHome} />
        <Route path="/admin/control/marketplace" component={MarketplaceHome} />
        <Route path="/admin/control/backoffice" component={BackOfficeHome} />
        <Route path="/admin/control/communications" component={CommunicationsHome} />
        <Route path="/admin/control/security" component={SecurityHome} />
        <Route path="/admin/control/content" component={ContentHome} />
        <Route path="/admin/control/analytics" component={AnalyticsHome} />
        <Route path="/admin/control/system" component={SystemHome} />
        <Route path="/admin/control/governance" component={GovernanceHome} />
        <Route path="/admin/control/regions" component={RegionControlHome} />

        {/* Default */}
        <Route component={MembersHome} />
      </Switch>
    </AdminLayout>
  );
}
