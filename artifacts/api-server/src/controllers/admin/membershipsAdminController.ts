import { Request, Response } from "express";
import { db, membershipsTable } from "@workspace/db";
import { eq, and, SQL } from "drizzle-orm";

/**
 * ADMIN: List all memberships with optional filters
 */
export async function listMemberships(req: Request, res: Response) {
  const { status, paymentStatus, kycStatus } = req.query;

  const conditions: SQL[] = [];

  if (status) {
    conditions.push(eq(membershipsTable.status, String(status)));
  }
  if (paymentStatus) {
    conditions.push(eq(membershipsTable.paymentStatus, String(paymentStatus)));
  }
  if (kycStatus) {
    conditions.push(eq(membershipsTable.kycStatus, String(kycStatus)));
  }

  const memberships = await db
    .select()
    .from(membershipsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined);

  return res.json({ memberships });
}

/**
 * ADMIN: Get membership by ID
 */
export async function getMembershipById(req: Request, res: Response) {
  const membershipId = Number(req.params.id);

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.id, membershipId))
    .limit(1);

  if (!membership) {
    return res.status(404).json({ error: "Membership not found" });
  }

  return res.json({ membership });
}

/**
 * ADMIN: Review KYC (approve or reject)
 */
export async function reviewMembershipKyc(req: Request, res: Response) {
  const membershipId = Number(req.params.id);
  const { decision } = req.body; // "approve" or "reject"

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.id, membershipId))
    .limit(1);

  if (!membership) {
    return res.status(404).json({ error: "Membership not found" });
  }

  if (decision === "approve") {
    const [updated] = await db
      .update(membershipsTable)
      .set({
        kycStatus: "approved",
        status: "active",
        kycReviewedAt: new Date(),
      })
      .where(eq(membershipsTable.id, membershipId))
      .returning();

    return res.json({ membership: updated });
  }

  if (decision === "reject") {
    const [updated] = await db
      .update(membershipsTable)
      .set({
        kycStatus: "rejected",
        status: "rejected",
        kycReviewedAt: new Date(),
      })
      .where(eq(membershipsTable.id, membershipId))
      .returning();

    return res.json({ membership: updated });
  }

  return res.status(400).json({ error: "Invalid decision" });
}

/**
 * ADMIN: Activate membership (manual override)
 */
export async function activateMembership(req: Request, res: Response) {
  const membershipId = Number(req.params.id);

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.id, membershipId))
    .limit(1);

  if (!membership) {
    return res.status(404).json({ error: "Membership not found" });
  }

  if (membership.kycStatus !== "approved") {
    return res.status(403).json({ error: "KYC must be approved first" });
  }

  const [updated] = await db
    .update(membershipsTable)
    .set({ status: "active" })
    .where(eq(membershipsTable.id, membershipId))
    .returning();

  return res.json({ membership: updated });
}

/**
 * ADMIN: Suspend membership
 */
export async function suspendMembership(req: Request, res: Response) {
  const membershipId = Number(req.params.id);

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.id, membershipId))
    .limit(1);

  if (!membership) {
    return res.status(404).json({ error: "Membership not found" });
  }

  const [updated] = await db
    .update(membershipsTable)
    .set({ status: "suspended" })
    .where(eq(membershipsTable.id, membershipId))
    .returning();

  return res.json({ membership: updated });
}

/**
 * ADMIN: Reinstate membership
 */
export async function reinstateMembership(req: Request, res: Response) {
  const membershipId = Number(req.params.id);

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.id, membershipId))
    .limit(1);

  if (!membership) {
    return res.status(404).json({ error: "Membership not found" });
  }

  if (membership.kycStatus !== "approved") {
    return res.status(403).json({ error: "Cannot reinstate without approved KYC" });
  }

  const [updated] = await db
    .update(membershipsTable)
    .set({ status: "active" })
    .where(eq(membershipsTable.id, membershipId))
    .returning();

  return res.json({ membership: updated });
}

/**
 * ADMIN: Reject membership (manual override)
 */
export async function rejectMembership(req: Request, res: Response) {
  const membershipId = Number(req.params.id);

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.id, membershipId))
    .limit(1);

  if (!membership) {
    return res.status(404).json({ error: "Membership not found" });
  }

  const [updated] = await db
    .update(membershipsTable)
    .set({ status: "rejected" })
    .where(eq(membershipsTable.id, membershipId))
    .returning();

  return res.json({ membership: updated });
}
