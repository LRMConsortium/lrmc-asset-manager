import { Router } from "express";
import { db, rolesTable, permissionsTable, rolePermissionsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "../../middlewares/auth";

const router = Router();

router.post("/role/create", requireAuth, async (req, res) => {
  const { role } = req.body;

  await db
    .insert(rolesTable)
    .values({ name: role })
    .onConflictDoNothing();

  res.json({ success: true });
});

router.post("/permission/create", requireAuth, async (req, res) => {
  const { permission } = req.body;

  await db
    .insert(permissionsTable)
    .values({ name: permission })
    .onConflictDoNothing();

  res.json({ success: true });
});

router.post("/grant", requireAuth, async (req, res) => {
  const { role, permission } = req.body;

  const r = await db.query.rolesTable.findFirst({
    where: eq(rolesTable.name, role)
  });

  const p = await db.query.permissionsTable.findFirst({
    where: eq(permissionsTable.name, permission)
  });

  await db
    .insert(rolePermissionsTable)
    .values({
      roleId: r!.id,
      permissionId: p!.id
    })
    .onConflictDoNothing();

  res.json({ success: true });
});

router.post("/revoke", requireAuth, async (req, res) => {
  const { role, permission } = req.body;

  const r = await db.query.rolesTable.findFirst({
    where: eq(rolesTable.name, role)
  });

  const p = await db.query.permissionsTable.findFirst({
    where: eq(permissionsTable.name, permission)
  });

  await db
    .delete(rolePermissionsTable)
    .where(
      and(
        eq(rolePermissionsTable.roleId, r!.id),
        eq(rolePermissionsTable.permissionId, p!.id)
      )
    );

  res.json({ success: true });
});

export default router;
