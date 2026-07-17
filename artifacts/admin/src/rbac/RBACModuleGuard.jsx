import { useRBAC } from "./useRBAC";
import Unauthorized from "../auth/Unauthorized";

export default function RBACModuleGuard({ allow, children }) {
  const { can, canAny, canAll, loading } = useRBAC();

  if (loading) {
    return <div style={{ padding: "2rem" }}>Checking permissions…</div>;
  }

  // allow can be:
  // - string: "view_finance"
  // - array: ["view_finance", "edit_finance"]
  // - object: { any: [...], all: [...] }

  if (typeof allow === "string") {
    if (!can(allow)) return <Unauthorized />;
  }

  if (Array.isArray(allow)) {
    if (!canAll(allow)) return <Unauthorized />;
  }

  if (typeof allow === "object") {
    if (allow.any && !canAny(allow.any)) return <Unauthorized />;
    if (allow.all && !canAll(allow.all)) return <Unauthorized />;
  }

  return children;
}
