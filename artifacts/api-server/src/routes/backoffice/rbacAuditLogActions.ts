import { Router } from "express";
import { requireAuth } from "../../middleware/requireAuth";
import {
  getAllAuditLogs,
  getAuditLogsByActor,
  getAuditLogsByTarget,
  getAuditLogsByAction
} from "../../rbac/auditLogService";

const router = Router();

// GET /backoffice/rbac/audit-log/all
router.get("/audit-log/all", requireAuth, async (req, res) => {
  const rows = await getAllAuditLogs();
  res.json(rows);
});

// GET /backoffice/rbac/audit-log/actor/:actorUserId
router.get("/audit-log/actor/:actorUserId", requireAuth, async (req, res) => {
  const actorUserId = Number(req.params.actorUserId);
  const rows = await getAuditLogsByActor(actorUserId);
  res.json(rows);
});

// GET /backoffice/rbac/audit-log/target/:targetUserId
router.get("/audit-log/target/:targetUserId", requireAuth, async (req, res) => {
  const targetUserId = Number(req.params.targetUserId);
  const rows = await getAuditLogsByTarget(targetUserId);
  res.json(rows);
});

// GET /backoffice/rbac/audit-log/action/:action
router.get("/audit-log/action/:action", requireAuth, async (req, res) => {
  const action = req.params.action;
  const rows = await getAuditLogsByAction(action);
  res.json(rows);
});

export default router;
