import { Request, Response, NextFunction } from "express";
import { db, membershipsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

/**
 * Members must pay the membership fee, pass KYC review, and have an active
 * membership status before they can access full member's-area data.
 * The web app only dims that UI client-side; this middleware is the
 * server-side backstop so a pending member can't reach the underlying data
 * via a direct API call. Admins are exempt.
 *
 * Assumes `requireAuth` already ran and validated the session.
 */
export async function requireApprovedMembership(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  // Privileged roles bypass the membership gate entirely.
  const privileged = ["admin", "founder", "executive", "staff", "hq"];
  if (req.session?.role && privileged.includes(req.session.role)) {
    return next();
  }

  const userId = req.session?.userId;
  if (!userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.userId, userId))
    .orderBy(desc(membershipsTable.id))
    .limit(1);

  if (!membership) {
    return res.status(403).json({ error: "No membership found" });
  }

  const { paymentStatus, kycStatus, status } = membership;

  const isPaid = paymentStatus === "paid";
  const isKycApproved = kycStatus === "approved";
  const isActive = status === "active";

  if (!isPaid || !isKycApproved || !isActive) {
    return res.status(403).json({
      error: "Membership not fully approved",
      details: { paymentStatus, kycStatus, status },
    });
  }

  // Attach membership to request for downstream handlers.
  (req as any).membership = membership;

  return next();
}
