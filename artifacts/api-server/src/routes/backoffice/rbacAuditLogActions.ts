import { Router } from "express";
import { db } from "@workspace/db";
import { sql } from "drizzle-orm";
import { requireAuth } from "../../middlewares/auth";

const router = Router();

// Get all audit logs
router.get("/audit-log/all", requireAuth, async (req, res) => {
  const logs = await db.execute(sql`
    SELECT * FROM rbac_audit_log
    ORDER BY created_at DESC
  `);

  res.json(logs);
});

// Filter by actor
router.get("/audit-log/actor/:id", requireAuth, async (req, res) => {
  const actorId = Number(req.params.id);

  const logs = await db.execute(sql`
    SELECT * FROM rbac_audit_log
    WHERE actor_user_id = ${actorId}
    ORDER BY created_at DESC
  `);

  res.json(logs);
});

// Filter by target
router.get("/audit-log/target/:id", requireAuth, async (req, res) => {
  const targetId = Number(req.params.id);

  const logs = await db.execute(sql`
    SELECT * FROM rbac_audit_log
    WHERE target_user_id = ${targetId}
    ORDER BY created_at DESC
  `);

  res.json(logs);
});

// Filter by action
router.get("/audit-log/action/:action", requireAuth, async (req, res) => {
  const action = req.params.action;

  const logs = await db.execute(sql`
    SELECT * FROM rbac_audit_log
    WHERE action = ${action}
    ORDER BY created_at DESC
  `);

  res.json(logs);
});

export default router;
