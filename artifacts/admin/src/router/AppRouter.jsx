import { BrowserRouter, Routes, Route } from "react-router-dom";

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

import HQLanding from "../pages/hq/HQLanding";
import HQLobby from "../pages/hq/HQLobby";
import HQLogin from "../pages/hq/HQLogin";
import HQMain from "../pages/hq/HQMain";

export default function AppRouter() {
  return (
    <BrowserRouter basename="/admin">
      <Routes>
        {/* Main entry point */}
        <Route path="/" element={<RoleAccessHome />} />

        {/* Admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allow={["admin", "founder"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Founder */}
        <Route
          path="/founder"
          element={
            <ProtectedRoute allow="founder">
              <FounderDashboard />
            </ProtectedRoute>
          }
        />

        {/* Executive */}
        <Route
          path="/executive"
          element={
            <ProtectedRoute allow={["executive", "founder"]}>
              <ExecutiveDashboard />
            </ProtectedRoute>
          }
        />

        {/* Staff */}
        <Route
          path="/staff"
          element={
            <ProtectedRoute allow={["staff", "executive", "founder"]}>
              <StaffDashboard />
            </ProtectedRoute>
          }
        />

        {/* Member / Client */}
        <Route
          path="/client"
          element={
            <ProtectedRoute allow={["member", "staff", "executive", "founder"]}>
              <ClientDashboard />
            </ProtectedRoute>
          }
        />

        {/* HQ Dashboard */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allow={["admin", "founder"]}>
              <AdminDashboardPage />
            </ProtectedRoute>
          }
        />

        {/* Audit Log */}
        <Route
          path="/audit-log"
          element={
            <ProtectedRoute allow={["admin", "founder"]}>
              <AuditLogPage />
            </ProtectedRoute>
          }
        />

        {/* Document Review Centre */}
        <Route
          path="/documents/review"
          element={
            <ProtectedRoute allow={["staff", "admin", "founder"]}>
              <DocumentReviewCenter />
            </ProtectedRoute>
          }
        />

        {/* HQ — public pages */}
        <Route path="/hq" element={<HQLanding />} />
        <Route path="/hq/lobby" element={<HQLobby />} />
        <Route path="/hq/login" element={<HQLogin />} />

        {/* HQ — protected pages */}
        <Route
          path="/hq/main"
          element={
            <ProtectedRoute allow={["admin", "founder"]}>
              <HQMain />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hq/admin"
          element={
            <ProtectedRoute allow={["admin", "founder"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hq/backoffice"
          element={
            <ProtectedRoute allow={["staff", "admin", "founder"]}>
              <ExecutiveDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hq/members"
          element={
            <ProtectedRoute allow={["member", "staff", "admin", "founder"]}>
              <ClientDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/hq/public" element={<RoleAccessHome />} />

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
      </Routes>
    </BrowserRouter>
  );
}
