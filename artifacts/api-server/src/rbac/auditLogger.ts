import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

interface AuditEvent {
  actorUserId: number;
  action: string;
  role?: string | null;
  permission?: string | null;
  targetUserId?: number | null;
}

export async function logRbacEvent(event: AuditEvent) {
  const {
    actorUserId,
    action,
    role = null,
    permission = null,
    targetUserId = null
  } = event;

  try {
    await db.execute(
      sql`
        INSERT INTO rbac_audit_log (
          actor_user_id,
          action,
          role,
          permission,
          target_user_id,
          created_at
        ) VALUES (${actorUserId}, ${action}, ${role}, ${permission}, ${targetUserId}, NOW())
      `
    );
  } catch (err) {
    console.error("Failed to write RBAC audit log:", err);
  }
}

// Backward-compatible alias used by rbacAuditActions.ts and checkPermissionWithAudit.ts
export async function logRBACAction(event: AuditEvent) {
  return logRbacEvent(event);
}
