/**
 * Members Portal — Backend Gate-Check Routes
 * All routes require at minimum the "member" role (requireMember).
 * Every access is audit-logged with userId, IP, and timestamp.
 */

import { Router } from "express";
import { requireMember } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

function auditLog(req: Parameters<typeof router.get>[1] extends (req: infer R, ...a: any[]) => any ? R : never, section: string) {
  logger.info(
    {
      userId: req.session.userId,
      role: req.session.role,
      ip: req.ip,
      timestamp: new Date().toISOString(),
      event: `members_${section}_access`,
    },
    `Member accessed portal section: ${section}`,
  );
}

// Portal root — member dashboard
router.get("/members/portal", requireMember, (req, res) => {
  auditLog(req, "dashboard");
  res.json({ section: "members.dashboard", role: req.session.role });
});

// Residency — residency workflows
router.get("/members/residency", requireMember, (req, res) => {
  auditLog(req, "residency");
  res.json({ section: "members.residency", role: req.session.role });
});

// Housing — host/tenant property system
router.get("/members/housing", requireMember, (req, res) => {
  auditLog(req, "housing");
  res.json({ section: "members.housing", role: req.session.role });
});

// Marketplace — member marketplace
router.get("/members/marketplace", requireMember, (req, res) => {
  auditLog(req, "marketplace");
  res.json({ section: "members.marketplace", role: req.session.role });
});

// Documents — document submission & tracking
router.get("/members/documents", requireMember, (req, res) => {
  auditLog(req, "documents");
  res.json({ section: "members.documents", role: req.session.role });
});

// Profile — member profile
router.get("/members/profile", requireMember, (req, res) => {
  auditLog(req, "profile");
  res.json({ section: "members.profile", role: req.session.role });
});

export default router;
