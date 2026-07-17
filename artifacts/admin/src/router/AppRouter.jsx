import { BrowserRouter, Routes, Route } from "react-router-dom";
import RoleAccessHome from "../components/RoleAccessHome";

import AdminDashboard from "./dashboards/AdminDashboard";
import StaffDashboard from "./dashboards/StaffDashboard";
import ClientDashboard from "./dashboards/ClientDashboard";

import Login from "./auth/Login";
import Unauthorized from "./auth/Unauthorized";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Main entry point after login */}
        <Route path="/" element={<RoleAccessHome />} />

        {/* Role dashboards */}
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/staff" element={<StaffDashboard />} />
        <Route path="/client" element={<ClientDashboard />} />

        {/* Auth pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
      </Routes>
    </BrowserRouter>
  );
}
