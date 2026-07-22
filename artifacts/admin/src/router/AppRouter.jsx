import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import RoleAccessHome from "../components/RoleAccessHome";
import ProtectedRoute from "../components/ProtectedRoute";
import AdminDashboard from "../dashboards/AdminDashboard";
import FounderDashboard from "../dashboards/FounderDashboard";
import ExecutiveDashboard from "../dashboards/ExecutiveDashboard";
import StaffDashboard from "../dashboards/StaffDashboard";
import ClientDashboard from "../dashboards/ClientDashboard";
import Login from "../auth/Login";
import Unauthorized from "../auth/Unauthorized";
import AuditLogPage from "../pages/AuditLogPage";
import AdminDashboardPage from "../pages/AdminDashboardPage";
import DocumentReviewCenter from "../backoffice/modules/Documents/DocumentReviewCenter";

// ── HQ public shell ─────────────────────────────────────────────────────────
import HQLanding from "../pages/hq/HQLanding";
import HQLobby from "../pages/hq/HQLobby";
import HQLogin from "../pages/hq/HQLogin";
import HQMain from "../pages/hq/HQMain";

// ── Founder Command Center (FCC) — sovereign apex layer ─────────────────────
import FounderCommandCenter from "../pages/hq/founder/FounderCommandCenter";
import FounderProfile       from "../pages/hq/founder/FounderProfile";

// ── HQ Admin Area ────────────────────────────────────────────────────────────
import HQAdminDashboard  from "../pages/hq/admin/AdminDashboard";
import HQAdminMembers    from "../pages/hq/admin/AdminMembers";
import HQAdminTreasury   from "../pages/hq/admin/AdminTreasury";
import HQAdminDocuments  from "../pages/hq/admin/AdminDocuments";
import HQAdminCompliance from "../pages/hq/admin/AdminCompliance";

// ── HQ Admin — Treasury Engine ───────────────────────────────────────────────
import TreasuryDashboard  from "../pages/hq/admin/treasury/TreasuryDashboard";
import TreasuryLedger     from "../pages/hq/admin/treasury/TreasuryLedger";
import TreasuryAllocation from "../pages/hq/admin/treasury/TreasuryAllocation";
import TreasuryRisk       from "../pages/hq/admin/treasury/TreasuryRisk";
import TreasurySettlement from "../pages/hq/admin/treasury/TreasurySettlement";

// ── HQ Back Office ───────────────────────────────────────────────────────────
import HQBackofficeDashboard  from "../pages/hq/backoffice/BackofficeDashboard";
import HQBackofficeDocuments  from "../pages/hq/backoffice/BackofficeDocuments";
import HQBackofficeIntake     from "../pages/hq/backoffice/BackofficeIntake";
import HQBackofficeCases      from "../pages/hq/backoffice/BackofficeCases";
import HQBackofficeAutomation from "../pages/hq/backoffice/BackofficeAutomation";

// ── HQ Back Office — Treasury ────────────────────────────────────────────────
import BackofficeTreasury    from "../pages/hq/backoffice/treasury/BackofficeTreasury";
import BackofficeRisk        from "../pages/hq/backoffice/treasury/BackofficeRisk";
import BackofficeSettlement  from "../pages/hq/backoffice/treasury/BackofficeSettlement";

const EXECUTIVE = ["admin", "executive", "founder"];
const STAFF_UP  = ["staff", "hq", "admin", "executive", "founder"];

/**
 * Catch-all redirect — sends authenticated users to the correct home for
 * their role, and unauthenticated users to the HQ login page.
 *
 *   founder / admin → /hq/admin      (Admin wing hub)
 *   staff           → /hq/backoffice (Back office hub)
 *   member / client → /hq/members    (Member-facing portal)
 *   not authed      → /hq/login
 */
function RoleRedirect() {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (!user) return <Navigate to="/hq/login" replace />;

  if (user.role === "founder" || user.role === "admin" || user.role === "executive") {
    return <Navigate to="/hq/admin" replace />;
  }

  if (user.role === "staff" || user.role === "hq") {
    return <Navigate to="/hq/backoffice" replace />;
  }

  // member / client
  return <Navigate to="/hq/members" replace />;
}

export default function AppRouter() {
  return (
    <BrowserRouter basename="/admin">
      <Routes>
        {/* ── Legacy role dashboards ─────────────────────────────────────── */}
        <Route path="/" element={<RoleAccessHome />} />
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />

        <Route path="/admin"     element={<ProtectedRoute allow={EXECUTIVE}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/founder"   element={<ProtectedRoute allow="founder"><FounderDashboard /></ProtectedRoute>} />
        <Route path="/executive" element={<ProtectedRoute allow={EXECUTIVE}><ExecutiveDashboard /></ProtectedRoute>} />
        <Route path="/staff"     element={<ProtectedRoute allow={STAFF_UP}><StaffDashboard /></ProtectedRoute>} />
        <Route path="/client"    element={<ProtectedRoute allow={["member", ...STAFF_UP]}><ClientDashboard /></ProtectedRoute>} />

        <Route path="/dashboard"        element={<ProtectedRoute allow={EXECUTIVE}><AdminDashboardPage /></ProtectedRoute>} />
        <Route path="/audit-log"        element={<ProtectedRoute allow={EXECUTIVE}><AuditLogPage /></ProtectedRoute>} />
        <Route path="/documents/review" element={<ProtectedRoute allow={STAFF_UP}><DocumentReviewCenter /></ProtectedRoute>} />

        {/* ── HQ public shell ────────────────────────────────────────────── */}
        <Route path="/hq"        element={<HQLanding />} />
        <Route path="/hq/lobby"  element={<HQLobby />} />
        <Route path="/hq/login"  element={<HQLogin />} />
        <Route path="/hq/main"   element={<ProtectedRoute allow={EXECUTIVE}><HQMain /></ProtectedRoute>} />

        {/* Convenience sub-portals reachable from HQMain cards */}
        <Route path="/hq/public"    element={<RoleAccessHome />} />
        <Route path="/hq/members"   element={<ProtectedRoute allow={["member", ...STAFF_UP]}><ClientDashboard /></ProtectedRoute>} />

        {/* ── Founder Command Center — sovereign apex, hidden access ────── */}
        <Route path="/hq/founder"         element={<ProtectedRoute allow={["founder"]}><FounderCommandCenter /></ProtectedRoute>} />
        <Route path="/hq/founder/profile" element={<ProtectedRoute allow={["founder"]}><FounderProfile /></ProtectedRoute>} />

        {/* ── HQ Admin Area (requireExecutive = admin | founder) ─────────── */}
        <Route path="/hq/admin"            element={<ProtectedRoute allow={EXECUTIVE}><HQAdminDashboard /></ProtectedRoute>} />
        <Route path="/hq/admin/members"    element={<ProtectedRoute allow={EXECUTIVE}><HQAdminMembers /></ProtectedRoute>} />
        <Route path="/hq/admin/treasury"   element={<ProtectedRoute allow={EXECUTIVE}><TreasuryDashboard /></ProtectedRoute>} />
        <Route path="/hq/admin/documents"  element={<ProtectedRoute allow={EXECUTIVE}><HQAdminDocuments /></ProtectedRoute>} />
        <Route path="/hq/admin/compliance" element={<ProtectedRoute allow={EXECUTIVE}><HQAdminCompliance /></ProtectedRoute>} />

        {/* ── Treasury Engine — Admin sub-pages ──────────────────────────── */}
        <Route path="/hq/admin/treasury/ledger"     element={<ProtectedRoute allow={EXECUTIVE}><TreasuryLedger /></ProtectedRoute>} />
        <Route path="/hq/admin/treasury/allocation" element={<ProtectedRoute allow={EXECUTIVE}><TreasuryAllocation /></ProtectedRoute>} />
        <Route path="/hq/admin/treasury/risk"       element={<ProtectedRoute allow={EXECUTIVE}><TreasuryRisk /></ProtectedRoute>} />
        <Route path="/hq/admin/treasury/settlement" element={<ProtectedRoute allow={EXECUTIVE}><TreasurySettlement /></ProtectedRoute>} />

        {/* ── HQ Back Office (requireStaff = staff | admin | founder) ───── */}
        <Route path="/hq/backoffice"            element={<ProtectedRoute allow={STAFF_UP}><HQBackofficeDashboard /></ProtectedRoute>} />
        <Route path="/hq/backoffice/documents"  element={<ProtectedRoute allow={STAFF_UP}><HQBackofficeDocuments /></ProtectedRoute>} />
        <Route path="/hq/backoffice/intake"     element={<ProtectedRoute allow={STAFF_UP}><HQBackofficeIntake /></ProtectedRoute>} />
        <Route path="/hq/backoffice/cases"      element={<ProtectedRoute allow={STAFF_UP}><HQBackofficeCases /></ProtectedRoute>} />
        <Route path="/hq/backoffice/automation" element={<ProtectedRoute allow={STAFF_UP}><HQBackofficeAutomation /></ProtectedRoute>} />

        {/* ── Treasury Engine — Backoffice sub-pages ─────────────────────── */}
        <Route path="/hq/backoffice/treasury"            element={<ProtectedRoute allow={STAFF_UP}><BackofficeTreasury /></ProtectedRoute>} />
        <Route path="/hq/backoffice/treasury/risk"       element={<ProtectedRoute allow={STAFF_UP}><BackofficeRisk /></ProtectedRoute>} />
        <Route path="/hq/backoffice/treasury/settlement" element={<ProtectedRoute allow={STAFF_UP}><BackofficeSettlement /></ProtectedRoute>} />

        {/* ── Catch-all — role-based redirect for any unmatched path ───── */}
        <Route path="*" element={<RoleRedirect />} />
      </Routes>
    </BrowserRouter>
  );
}
