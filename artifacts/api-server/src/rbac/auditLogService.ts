import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

export async function getAllAuditLogs() {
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
      ORDER BY created_at DESC
    `
  );

  return rows;
}

export async function getAuditLogsByActor(actorUserId: number) {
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
      WHERE actor_user_id = ${actorUserId}
      ORDER BY created_at DESC
    `
  );

  return rows;
}

export async function getAuditLogsByTarget(targetUserId: number) {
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
      WHERE target_user_id = ${targetUserId}
      ORDER BY created_at DESC
    `
  );

  return rows;
}

export async function getAuditLogsByAction(action: string) {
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
      WHERE action = ${action}
      ORDER BY created_at DESC
    `
  );

  return rows;
}
