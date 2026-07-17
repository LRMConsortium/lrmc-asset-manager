import { useRBAC } from "./useRBAC";

export default function RBACElementGuard({ allow, children }) {
  const { can, canAny, canAll } = useRBAC();

  if (typeof allow === "string") {
    if (!can(allow)) return null;
  }

  if (Array.isArray(allow)) {
    if (!canAll(allow)) return null;
  }

  if (typeof allow === "object") {
    if (allow.any && !canAny(allow.any)) return null;
    if (allow.all && !canAll(allow.all)) return null;
  }

  return children;
}
