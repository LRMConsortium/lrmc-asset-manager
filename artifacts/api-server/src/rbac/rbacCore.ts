import {
  db,
  userRolesTable,
  rolesTable,
  rolePermissionsTable,
  permissionsTable
} from "@workspace/db";
import { eq, inArray } from "drizzle-orm";

export async function hasPermission(
  userId: number,
  permission: string
): Promise<boolean> {
  const userRoles = await db
    .select()
    .from(userRolesTable)
    .where(eq(userRolesTable.userId, userId))
    .innerJoin(rolesTable, eq(userRolesTable.roleId, rolesTable.id));

  const roleIds = userRoles.map((r) => r.roles.id);

  if (roleIds.length === 0) return false;

  const rolePerms = await db
    .select()
    .from(rolePermissionsTable)
    .where(inArray(rolePermissionsTable.roleId, roleIds))
    .innerJoin(
      permissionsTable,
      eq(rolePermissionsTable.permissionId, permissionsTable.id)
    );

  const userPermissions = rolePerms.map((p) => p.permissions.name);

  return userPermissions.includes(permission);
}
