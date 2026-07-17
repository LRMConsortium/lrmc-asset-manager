import { Router } from "express";
import { grantPermission, revokePermission, createRole, createPermission } from "../../rbac/rbacCore";
import { logRbacEvent } from "../../rbac/auditLogger";
import { requireAuth } from "../../middlewares/auth";

const router = Router();

// Grant permission
router.post("/grant", requireAuth, async (req, res) => {
  const { actorUserId, targetUserId, permission } = req.body;

  await grantPermission(targetUserId, permission);

  await logRbacEvent({
    actorUserId,
    targetUserId,
    permission,
    action: "grant_permission"
  });

  res.json({ success: true });
});

// Revoke permission
router.post("/revoke", requireAuth, async (req, res) => {
  const { actorUserId, targetUserId, permission } = req.body;

  await revokePermission(targetUserId, permission);

  await logRbacEvent({
    actorUserId,
    targetUserId,
    permission,
    action: "revoke_permission"
  });

  res.json({ success: true });
});

// Create role
router.post("/role", requireAuth, async (req, res) => {
  const { actorUserId, roleName } = req.body;

  await createRole(roleName);

  await logRbacEvent({
    actorUserId,
    role: roleName,
    action: "create_role"
  });

  res.json({ success: true });
});

// Create permission
router.post("/permission", requireAuth, async (req, res) => {
  const { actorUserId, permissionName } = req.body;

  await createPermission(permissionName);

  await logRbacEvent({
    actorUserId,
    permission: permissionName,
    action: "create_permission"
  });

  res.json({ success: true });
});

export default router;
