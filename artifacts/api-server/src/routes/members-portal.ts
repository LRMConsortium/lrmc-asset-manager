/**
 * Members Portal — Backend Gate-Check Routes
 * All routes require at minimum the "member" role (requireMember).
 * Every access is audit-logged with userId, IP, and timestamp.
 */

import { Router } from "express";
import { eq } from "drizzle-orm";
import { db, membershipsTable, proofOfStayTable } from "@workspace/db";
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

// Member summary — single endpoint powering the dashboard
router.get("/member/summary", requireMember, async (req, res): Promise<void> => {
  auditLog(req, "summary");
  const userId = req.session.userId!;

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.userId, userId));

  const documents = membership
    ? await db
        .select()
        .from(proofOfStayTable)
        .where(eq(proofOfStayTable.userId, userId))
    : [];

  const submittedCount = documents.length;
  const requiredCount = 9;

  res.json({
    membership: membership
      ? {
          status: membership.status,
          paymentStatus: membership.paymentStatus,
          memberId: `LRMC-${String(membership.id).padStart(4, "0")}`,
          joinedAt: membership.createdAt,
          type: membership.type,
        }
      : null,
    payments: membership
      ? {
          lastPaymentAmount: membership.feePaidCents / 100,
          lastPaymentDate: membership.createdAt,
          nextDueDate: null,
        }
      : null,
    kyc: membership
      ? {
          status: membership.kycStatus,
          submittedCount,
          requiredCount,
        }
      : null,
    ususu: null,
    support: {
      region: "Greater Banjul Area",
      email: "hq@africalrmc.com",
      phone: "+220 000 0000",
    },
  });
});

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
