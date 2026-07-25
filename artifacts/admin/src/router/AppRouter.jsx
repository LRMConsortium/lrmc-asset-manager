import { Router, Switch, Route, Redirect } from "wouter";
import { useAuth } from "../context/AuthContext";
import RoleAccessHome from "../components/RoleAccessHome";
import ProtectedRoute from "../components/ProtectedRoute";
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
import FounderCleanup       from "../pages/hq/founder/FounderCleanup";

// ── HQ Admin Area ────────────────────────────────────────────────────────────
import HQAdminDashboard  from "../pages/hq/admin/AdminDashboard";
import HQAdminMembers    from "../pages/hq/admin/AdminMembers";
import HQAdminTreasury   from "../pages/hq/admin/AdminTreasury";
import HQAdminDocuments  from "../pages/hq/admin/AdminDocuments";
import HQAdminCompliance from "../pages/hq/admin/AdminCompliance";
import HQAdminMobility  from "../pages/hq/admin/AdminMobility";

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

  if (!user) return <Redirect to="/hq/login" />;

  if (user.role === "founder" || user.role === "admin" || user.role === "executive") {
    return <Redirect to="/hq/admin" />;
  }

  if (user.role === "staff" || user.role === "hq") {
    return <Redirect to="/hq/backoffice" />;
  }

  // member / client
  return <Redirect to="/hq/members" />;
}

export default function AppRouter() {
  return (
    <Router>
      <Switch>
        {/* ── Legacy role dashboards ─────────────────────────────────────── */}
        <Route path="/"><RoleAccessHome /></Route>
        <Route path="/login"><Login /></Route>
        <Route path="/unauthorized"><Unauthorized /></Route>

        <Route path="/admin"><Redirect to="/hq/admin" /></Route>
        <Route path="/founder"><Redirect to="/hq/founder" /></Route>
        <Route path="/executive"><Redirect to="/hq/admin" /></Route>
        <Route path="/staff"><Redirect to="/hq/backoffice" /></Route>
        <Route path="/client"><Redirect to="/hq/members" /></Route>

        <Route path="/dashboard">
          <ProtectedRoute allow={EXECUTIVE}><AdminDashboardPage /></ProtectedRoute>
        </Route>
        <Route path="/audit-log">
          <ProtectedRoute allow={EXECUTIVE}><AuditLogPage /></ProtectedRoute>
        </Route>
        <Route path="/documents/review">
          <ProtectedRoute allow={STAFF_UP}><DocumentReviewCenter /></ProtectedRoute>
        </Route>

        {/* ── HQ public shell ────────────────────────────────────────────── */}
        <Route path="/hq"><HQLanding /></Route>
        <Route path="/hq/lobby"><HQLobby /></Route>
        <Route path="/hq/login"><HQLogin /></Route>
        <Route path="/hq/main">
          <ProtectedRoute allow={EXECUTIVE}><HQMain /></ProtectedRoute>
        </Route>

        {/* Convenience sub-portals reachable from HQMain cards */}
        <Route path="/hq/public"><RoleAccessHome /></Route>
        <Route path="/hq/members">
          <ProtectedRoute allow={["member", ...STAFF_UP]}><ClientDashboard /></ProtectedRoute>
        </Route>

        {/* ── Founder Command Center — sovereign apex, hidden access ────── */}
        <Route path="/hq/founder">
          <ProtectedRoute allow={["founder"]}><FounderCommandCenter /></ProtectedRoute>
        </Route>
        <Route path="/hq/founder/profile">
          <ProtectedRoute allow={["founder"]}><FounderProfile /></ProtectedRoute>
        </Route>
        <Route path="/hq/founder/cleanup">
          <ProtectedRoute allow={["founder"]}><FounderCleanup /></ProtectedRoute>
        </Route>

        {/* ── HQ Admin Area (requireExecutive = admin | founder) ─────────── */}
        <Route path="/hq/admin">
          <ProtectedRoute allow={EXECUTIVE}><HQAdminDashboard /></ProtectedRoute>
        </Route>
        <Route path="/hq/admin/members">
          <ProtectedRoute allow={EXECUTIVE}><HQAdminMembers /></ProtectedRoute>
        </Route>
        <Route path="/hq/admin/treasury">
          <ProtectedRoute allow={EXECUTIVE}><TreasuryDashboard /></ProtectedRoute>
        </Route>
        <Route path="/hq/admin/documents">
          <ProtectedRoute allow={EXECUTIVE}><HQAdminDocuments /></ProtectedRoute>
        </Route>
        <Route path="/hq/admin/compliance">
          <ProtectedRoute allow={EXECUTIVE}><HQAdminCompliance /></ProtectedRoute>
        </Route>
        <Route path="/hq/admin/mobility">
          <ProtectedRoute allow={EXECUTIVE}><HQAdminMobility /></ProtectedRoute>
        </Route>

        {/* ── Treasury Engine — Admin sub-pages ──────────────────────────── */}
        <Route path="/hq/admin/treasury/ledger">
          <ProtectedRoute allow={EXECUTIVE}><TreasuryLedger /></ProtectedRoute>
        </Route>
        <Route path="/hq/admin/treasury/allocation">
          <ProtectedRoute allow={EXECUTIVE}><TreasuryAllocation /></ProtectedRoute>
        </Route>
        <Route path="/hq/admin/treasury/risk">
          <ProtectedRoute allow={EXECUTIVE}><TreasuryRisk /></ProtectedRoute>
        </Route>
        <Route path="/hq/admin/treasury/settlement">
          <ProtectedRoute allow={EXECUTIVE}><TreasurySettlement /></ProtectedRoute>
        </Route>

        {/* ── HQ Back Office (requireStaff = staff | admin | founder) ───── */}
        <Route path="/hq/backoffice">
          <ProtectedRoute allow={STAFF_UP}><HQBackofficeDashboard /></ProtectedRoute>
        </Route>
        <Route path="/hq/backoffice/documents">
          <ProtectedRoute allow={STAFF_UP}><HQBackofficeDocuments /></ProtectedRoute>
        </Route>
        <Route path="/hq/backoffice/intake">
          <ProtectedRoute allow={STAFF_UP}><HQBackofficeIntake /></ProtectedRoute>
        </Route>
        <Route path="/hq/backoffice/cases">
          <ProtectedRoute allow={STAFF_UP}><HQBackofficeCases /></ProtectedRoute>
        </Route>
        <Route path="/hq/backoffice/automation">
          <ProtectedRoute allow={STAFF_UP}><HQBackofficeAutomation /></ProtectedRoute>
        </Route>

        {/* ── Treasury Engine — Backoffice sub-pages ─────────────────────── */}
        <Route path="/hq/backoffice/treasury">
          <ProtectedRoute allow={STAFF_UP}><BackofficeTreasury /></ProtectedRoute>
        </Route>
        <Route path="/hq/backoffice/treasury/risk">
          <ProtectedRoute allow={STAFF_UP}><BackofficeRisk /></ProtectedRoute>
        </Route>
        <Route path="/hq/backoffice/treasury/settlement">
          <ProtectedRoute allow={STAFF_UP}><BackofficeSettlement /></ProtectedRoute>
        </Route>

        {/* ── Catch-all — role-based redirect for any unmatched path ───── */}
        <Route><RoleRedirect /></Route>
      </Switch>
    </Router>
  );
}
