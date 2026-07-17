import RBACModuleGuard from "../../../rbac/RBACModuleGuard";

export default function FinanceOperationsHome() {
  return (
    <RBACModuleGuard allow="view_finance">
      <div>
        <h1>Finance Operations</h1>
        {/* module content */}
      </div>
    </RBACModuleGuard>
  );
}
