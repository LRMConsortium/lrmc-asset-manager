import { Request, Response } from "express";
import { db, membershipsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

/**
 * PUBLIC: Verify membership status
 * Safe for immigration, landlords, employers, banks, etc.
 */
export async function verifyMembership(req: Request, res: Response) {
  const membershipId = Number(req.params.id);

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.id, membershipId))
    .limit(1);

  if (!membership) {
    return res.status(404).json({ error: "Membership not found" });
  }

  const [user] = await db
    .select({
      fullName: usersTable.fullName,
    })
    .from(usersTable)
    .where(eq(usersTable.id, membership.userId))
    .limit(1);

  return res.json({
    membership: {
      membershipId: membership.id,
      memberName: user.fullName,
      status: membership.status,
      kycStatus: membership.kycStatus,
      issuedAt: membership.createdAt,
      verifiedAt: new Date().toISOString(),
    },
  });
}
