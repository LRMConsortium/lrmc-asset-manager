import { Router } from "express";
import { db, rolesTable, permissionsTable, rolePermissionsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { logRBACAction } from "../../rbac/auditLogger";
import { requireAuth } from "../../middlewares/auth";

const router = Router();

// Create role + audit
router.post("/role/create", requireAuth, async (req, res) => {
  const { role } = req.body;
  const actorUserId = req.user?.id;

  await db.insert(rolesTable).values({ name: role }).onConflictDoNothing();

  await logRBACAction({
    actorUserId,
    action: "create_role",
    role
  });

  res.json({ success: true });
});

// Create permission + audit
router.post("/permission/create", requireAuth, async (req, res) => {
  const { permission } = req.body;
  const actorUserId = req.user?.id;

  await db
    .insert(permissionsTable)
    .values({ name: permission })
    .onConflictDoNothing();

  await logRBACAction({
    actorUserId,
    action: "create_permission",
    permission
  });

  res.json({ success: true });
});

// Grant permission + audit
router.post("/grant", requireAuth, async (req, res) => {
  const { role, permission, targetUserId } = req.body;
  const actorUserId = req.user?.id;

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

  await logRBACAction({
    actorUserId,
    action: "grant_permission",
    role,
    permission,
    targetUserId
  });

  res.json({ success: true });
});

// Revoke permission + audit
router.post("/revoke", requireAuth, async (req, res) => {
  const { role, permission, targetUserId } = req.body;
  const actorUserId = req.user?.id;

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

  await logRBACAction({
    actorUserId,
    action: "revoke_permission",
    role,
    permission,
    targetUserId
  });

  res.json({ success: true });
});

export default router;
