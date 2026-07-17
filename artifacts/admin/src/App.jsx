import { AuthProvider } from "./context/AuthContext";
import { RBACProvider } from "./rbac/RBACContext";
import { AuditLogProvider } from "./context/AuditLogContext";
import { DashboardProvider } from "./context/DashboardContext";
import AppRouter from "./router/AppRouter";

export default function App() {
  return (
    <AuthProvider>
      <RBACProvider>
        <AuditLogProvider>
          <DashboardProvider>
            <AppRouter />
          </DashboardProvider>
        </AuditLogProvider>
      </RBACProvider>
    </AuthProvider>
  );
}
