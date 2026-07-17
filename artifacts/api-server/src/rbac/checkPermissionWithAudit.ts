import { hasPermission } from "./rbacCore";
import { logRbacEvent } from "./auditLogger";

export async function checkPermissionWithAudit(
  actorUserId: number,
  permission: string,
  targetUserId: number | null = null
): Promise<boolean> {
  const allowed = await hasPermission(actorUserId, permission);

  await logRbacEvent({
    actorUserId,
    action: allowed ? "access_allowed" : "access_denied",
    permission,
    targetUserId
  });

  return allowed;
}
