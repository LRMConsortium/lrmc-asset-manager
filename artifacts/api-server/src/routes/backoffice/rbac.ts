import { Router } from "express";
import { db, rolesTable, permissionsTable, rolePermissionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../../middlewares/auth";

const router = Router();

router.get("/", requireAuth, async (req, res) => {
  const roleRows = await db.select().from(rolesTable);
  const permRows = await db.select().from(permissionsTable);

  const matrix: Record<string, string[]> = {};

  for (const role of roleRows) {
    const rp = await db
      .select()
      .from(rolePermissionsTable)
      .where(eq(rolePermissionsTable.roleId, role.id))
      .innerJoin(permissionsTable, eq(rolePermissionsTable.permissionId, permissionsTable.id));

    matrix[role.name] = rp.map((r) => r.permissions.name);
  }

  res.json({
    roles: roleRows.map((r) => r.name),
    permissions: permRows.map((p) => p.name),
    matrix,
  });
});

export default router;
