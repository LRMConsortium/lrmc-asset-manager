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

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<RoleAccessHome />} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allow={["admin", "founder"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/founder"
          element={
            <ProtectedRoute allow="founder">
              <FounderDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/executive"
          element={
            <ProtectedRoute allow={["executive", "founder"]}>
              <ExecutiveDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/staff"
          element={
            <ProtectedRoute allow={["staff", "executive", "founder"]}>
              <StaffDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/client"
          element={
            <ProtectedRoute allow={["member", "staff", "executive", "founder"]}>
              <ClientDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
      </Routes>
    </BrowserRouter>
  );
}
