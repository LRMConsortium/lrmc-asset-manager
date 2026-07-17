import { Router, type IRouter, type Request, type Response } from "express";
import { db, rolesTable, permissionsTable, rolePermissionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/backoffice/rbac", requireAuth, async (req: Request, res: Response) => {
  try {
    const roles = await db.select().from(rolesTable);
    const permissions = await db.select().from(permissionsTable);
    const rolePerms = await db.select().from(rolePermissionsTable);

    // Build matrix: { roleName: [permName, ...] }
    const matrix: Record<string, string[]> = {};

    for (const role of roles) {
      const permIds = rolePerms
        .filter((rp) => rp.roleId === role.id)
        .map((rp) => rp.permissionId);

      matrix[role.name] = permissions
        .filter((p) => permIds.includes(p.id))
        .map((p) => p.name);
    }

    res.json({
      roles: roles.map((r) => r.name),
      permissions: permissions.map((p) => p.name),
      matrix,
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to load RBAC data" });
  }
});

export default router;
