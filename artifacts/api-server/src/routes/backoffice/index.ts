import { Router } from "express";

import rbacRoutes from "./rbac";
import rbacAuditActionsRoutes from "./rbacAuditActions";
import rbacAuditLogActionsRoutes from "./rbacAuditLogActions";
import rbacAuditQueryRoutes from "./rbacAuditLog";

const router = Router();

// RBAC core
router.use("/rbac", rbacRoutes);

// RBAC mutations (grant/revoke/create) with audit logging
router.use("/rbac", rbacAuditActionsRoutes);

// RBAC audit log queries
router.use("/rbac", rbacAuditLogActionsRoutes);
router.use("/rbac", rbacAuditQueryRoutes);

export default router;
