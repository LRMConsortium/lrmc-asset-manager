import { Request, Response, NextFunction } from "express";
import { db, membershipsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export async function requireApprovedMembership(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const userId = req.session?.userId;
  if (!userId) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.userId, userId))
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

  // Attach membership to request for downstream handlers
  (req as any).membership = membership;

  return next();
}
