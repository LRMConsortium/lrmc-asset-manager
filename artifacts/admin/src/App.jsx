import { AuthProvider } from "./context/AuthContext";
import { RBACProvider } from "./rbac/RBACContext";
import AppRouter from "./router/AppRouter";

export default function App() {
  return (
    <AuthProvider>
      <RBACProvider>
        <AppRouter />
      </RBACProvider>
    </AuthProvider>
  );
}
