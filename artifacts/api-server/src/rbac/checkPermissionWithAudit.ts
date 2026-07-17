import {
  db,
  userRolesTable,
  rolesTable,
  rolePermissionsTable,
  permissionsTable
} from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { logRBACAction } from "./auditLogger";

export function checkPermissionWithAudit(permission: string) {
  return async (req: any, res: any, next: any) => {
    const actorUserId = req.user?.id;

    if (!actorUserId) {
      await logRBACAction({
        actorUserId: 0,
        action: "access_denied_no_user",
        permission
      });
      return res.status(401).json({ error: "Unauthorized" });
    }

    // Get user's roles
    const userRoles = await db
      .select()
      .from(userRolesTable)
      .where(eq(userRolesTable.userId, actorUserId))
      .innerJoin(rolesTable, eq(userRolesTable.roleId, rolesTable.id));

    const roleIds = userRoles.map((r) => r.roles.id);

    if (roleIds.length === 0) {
      await logRBACAction({
        actorUserId,
        action: "access_denied_no_roles",
        permission
      });
      return res.status(403).json({ error: "Forbidden" });
    }

    // Get permissions for those roles
    const rolePerms = await db
      .select()
      .from(rolePermissionsTable)
      .where(inArray(rolePermissionsTable.roleId, roleIds))
      .innerJoin(
        permissionsTable,
        eq(rolePermissionsTable.permissionId, permissionsTable.id)
      );

    const userPermissions = rolePerms.map((p) => p.permissions.name);

    if (!userPermissions.includes(permission)) {
      await logRBACAction({
        actorUserId,
        action: "access_denied",
        permission
      });
      return res.status(403).json({ error: "Forbidden" });
    }

    // Access allowed
    await logRBACAction({
      actorUserId,
      action: "access_allowed",
      permission
    });

    next();
  };
}
