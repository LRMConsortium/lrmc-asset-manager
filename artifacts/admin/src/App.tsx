import { Routes, Route } from "react-router-dom";

import InfoPage from "./admin/InfoPage";
import AdminApp from "./admin/AdminApp";
import BackofficeApp from "./backoffice/BackofficeApp";

import AuthGate from "./shared/utils/AuthGate";

export default function App() {
  return (
    <Routes>

      {/* Virtual HQ Entry Screen */}
      <Route path="/admin" element={<InfoPage />} />

      {/* Admin Dashboard (protected) */}
      <Route
        path="/admin/control/*"
        element={
          <AuthGate role="admin">
            <AdminApp />
          </AuthGate>
        }
      />

      {/* Back Office Dashboard (protected) */}
      <Route
        path="/backoffice/control/*"
        element={
          <AuthGate role="staff">
            <BackofficeApp />
          </AuthGate>
        }
      />

      {/* Default fallback */}
      <Route path="*" element={<InfoPage />} />

    </Routes>
  );
}
