import { Request, Response } from "express";
import { db, membershipsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

/**
 * MEMBER: Membership Certificate Payload
 * Requires requireApprovedMembership middleware
 */
export async function getMyMembershipCertificate(req: Request, res: Response) {
  const membership = (req as any).membership;
  const userId = req.session!.userId;

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, userId))
    .limit(1);

  const certificate = {
    membershipId: membership.id,
    memberName: user.fullName,
    memberEmail: user.email,
    status: membership.status,
    issuedAt: new Date().toISOString(),
    validFrom: membership.createdAt?.toISOString?.() ?? new Date().toISOString(),
    feePaidCents: membership.feePaidCents,
    paymentMethod: membership.stripeCheckoutSessionId
      ? "stripe"
      : membership.flutterwaveRef
      ? "flutterwave"
      : "free",
    kycStatus: membership.kycStatus,
    kycSubmittedAt: membership.kycSubmittedAt?.toISOString?.(),
    kycReviewedAt: membership.kycReviewedAt?.toISOString?.(),
    verificationUrl: `https://africalrmc.com/verify/membership/${membership.id}`,
    issuer: {
      name: "Legacy Rental Management Consortium",
      region: "The Gambia",
    },
  };

  return res.json({ certificate });
}
