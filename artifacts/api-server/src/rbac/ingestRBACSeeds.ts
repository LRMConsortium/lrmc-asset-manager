import { db, rolesTable, permissionsTable, rolePermissionsTable } from "@workspace/db";
import seeds from "./permissionSeeds.json";
import { eq } from "drizzle-orm";

export async function ingestRBACSeeds() {
  // Insert roles
  for (const roleName of seeds.roles) {
    await db.insert(rolesTable).values({ name: roleName }).onConflictDoNothing();
  }

  // Insert permissions
  for (const permName of seeds.permissions) {
    await db
      .insert(permissionsTable)
      .values({ name: permName })
      .onConflictDoNothing();
  }

  // Insert matrix
  for (const roleName of Object.keys(seeds.matrix)) {
    const role = await db.query.rolesTable.findFirst({
      where: eq(rolesTable.name, roleName)
    });

    for (const permName of seeds.matrix[roleName as keyof typeof seeds.matrix]) {
      const perm = await db.query.permissionsTable.findFirst({
        where: eq(permissionsTable.name, permName)
      });

      await db
        .insert(rolePermissionsTable)
        .values({
          roleId: role!.id,
          permissionId: perm!.id
        })
        .onConflictDoNothing();
    }
  }
}
