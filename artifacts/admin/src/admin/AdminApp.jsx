import { Routes, Route } from "react-router-dom";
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
      <Routes>
        <Route path="members" element={<MembersHome />} />
        <Route path="finance" element={<FinanceHome />} />
        <Route path="marketplace" element={<MarketplaceHome />} />
        <Route path="backoffice" element={<BackOfficeHome />} />
        <Route path="communications" element={<CommunicationsHome />} />
        <Route path="security" element={<SecurityHome />} />
        <Route path="content" element={<ContentHome />} />
        <Route path="analytics" element={<AnalyticsHome />} />
        <Route path="system" element={<SystemHome />} />
        <Route path="governance" element={<GovernanceHome />} />
        <Route path="regions" element={<RegionControlHome />} />

        {/* Default */}
        <Route path="*" element={<MembersHome />} />
      </Routes>
    </AdminLayout>
  );
}
