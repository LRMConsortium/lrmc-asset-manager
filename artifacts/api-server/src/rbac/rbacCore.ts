import {
  db,
  userRolesTable,
  rolesTable,
  rolePermissionsTable,
  permissionsTable
} from "@workspace/db";
import { eq, inArray, and } from "drizzle-orm";

export async function createRole(roleName: string): Promise<void> {
  await db
    .insert(rolesTable)
    .values({ name: roleName })
    .onConflictDoNothing();
}

export async function createPermission(permissionName: string): Promise<void> {
  await db
    .insert(permissionsTable)
    .values({ name: permissionName })
    .onConflictDoNothing();
}

export async function grantPermission(
  userId: number,
  permission: string
): Promise<void> {
  const role = await db.query.userRolesTable.findFirst({
    where: eq(userRolesTable.userId, userId)
  });

  const perm = await db.query.permissionsTable.findFirst({
    where: eq(permissionsTable.name, permission)
  });

  if (!role || !perm) return;

  await db
    .insert(rolePermissionsTable)
    .values({ roleId: role.roleId, permissionId: perm.id })
    .onConflictDoNothing();
}

export async function revokePermission(
  userId: number,
  permission: string
): Promise<void> {
  const role = await db.query.userRolesTable.findFirst({
    where: eq(userRolesTable.userId, userId)
  });

  const perm = await db.query.permissionsTable.findFirst({
    where: eq(permissionsTable.name, permission)
  });

  if (!role || !perm) return;

  await db
    .delete(rolePermissionsTable)
    .where(
      and(
        eq(rolePermissionsTable.roleId, role.roleId),
        eq(rolePermissionsTable.permissionId, perm.id)
      )
    );
}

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
