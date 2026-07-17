import { AuthProvider } from "./context/AuthContext";
import { RBACProvider } from "./rbac/RBACContext";
import { AuditLogProvider } from "./context/AuditLogContext";
import AppRouter from "./router/AppRouter";

export default function App() {
  return (
    <AuthProvider>
      <RBACProvider>
        <AuditLogProvider>
          <AppRouter />
        </AuditLogProvider>
      </RBACProvider>
    </AuthProvider>
  );
}
