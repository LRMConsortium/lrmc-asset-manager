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

        {/* Auth */}
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
      </Routes>
    </BrowserRouter>
  );
}
