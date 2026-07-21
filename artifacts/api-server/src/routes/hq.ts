/**
 * HQ Backend Routes
 * Serves session-access confirmation for each HQ section.
 * These are lightweight gate-check endpoints — the real data lives in
 * domain-specific routes (admin/, backoffice/, etc.).
 */

import { Router } from "express";
import { requireExecutive, requireStaff, requireMember } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

// Public — no auth
router.get("/hq/public", (_req, res) => {
  res.json({ section: "public", access: "open" });
});

// Member+ — any authenticated user with member role or above
router.get("/hq/members", requireMember, (req, res) => {
  res.json({ section: "members", role: req.session.role });
});

// Staff+ — staff, admin, founder
router.get("/hq/backoffice", requireStaff, (req, res) => {
  res.json({ section: "backoffice", role: req.session.role });
});

// Executive — admin or founder only
router.get("/hq/main", requireExecutive, (req, res) => {
  // Audit log every successful executive access
  logger.info(
    {
      userId: req.session.userId,
      role: req.session.role,
      ip: req.ip,
      timestamp: new Date().toISOString(),
      event: "hq_main_access",
    },
    "Executive accessed HQ main suite",
  );
  res.json({ section: "main", role: req.session.role });
});

router.get("/hq/admin", requireExecutive, (req, res) => {
  logger.info(
    {
      userId: req.session.userId,
      role: req.session.role,
      ip: req.ip,
      timestamp: new Date().toISOString(),
      event: "hq_admin_access",
    },
    "Executive accessed HQ admin area",
  );
  res.json({ section: "admin", role: req.session.role });
});

export default router;
