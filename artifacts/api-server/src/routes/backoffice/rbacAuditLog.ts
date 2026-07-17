import { Router } from "express";
import { db } from "@workspace/db";
import { sql } from "drizzle-orm";
import { requireAuth } from "../../middleware/requireAuth";

const router = Router();

// GET /backoffice/rbac/audit-log
router.get("/audit-log", requireAuth, async (req, res) => {
  const { actorUserId, targetUserId, action } = req.query;

  const conditions: ReturnType<typeof sql>[] = [];

  if (actorUserId) {
    conditions.push(sql`actor_user_id = ${Number(actorUserId)}`);
  }

  if (targetUserId) {
    conditions.push(sql`target_user_id = ${Number(targetUserId)}`);
  }

  if (action) {
    conditions.push(sql`action = ${String(action)}`);
  }

  const whereClause =
    conditions.length > 0
      ? sql`WHERE ${sql.join(conditions, sql` AND `)}`
      : sql``;

  const rows = await db.execute(
    sql`
      SELECT
        id,
        actor_user_id,
        action,
        role,
        permission,
        target_user_id,
        created_at
      FROM rbac_audit_log
      ${whereClause}
      ORDER BY created_at DESC
    `
  );

  res.json(rows);
});

export default router;
