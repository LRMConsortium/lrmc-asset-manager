import { Request, Response, NextFunction } from "express";
import { checkPermissionWithAudit } from "../rbac/checkPermissionWithAudit";

export function requirePermission(permission: string) {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const actorUserId = req.session.userId;

      if (!actorUserId) {
        return res.status(401).json({ error: "Unauthorized: No user context." });
      }

      const allowed = await checkPermissionWithAudit(actorUserId, permission);

      if (!allowed) {
        return res.status(403).json({ error: "Forbidden: Insufficient permissions." });
      }

      next();
    } catch (err) {
      console.error("RBAC middleware error:", err);
      return res.status(500).json({ error: "RBAC middleware failure." });
    }
  };
}
