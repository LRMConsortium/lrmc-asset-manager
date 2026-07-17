import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

export async function logRBACAction({
  actorUserId,
  action,
  role,
  permission,
  targetUserId
}: {
  actorUserId: number;
  action: string;
  role?: string;
  permission?: string;
  targetUserId?: number;
}) {
  await db.execute(
    sql`
      INSERT INTO rbac_audit_log (actor_user_id, action, role, permission, target_user_id)
      VALUES (${actorUserId}, ${action}, ${role ?? null}, ${permission ?? null}, ${targetUserId ?? null});
    `
  );
}
