import { Request, Response } from "express";
import { eq, and } from "drizzle-orm";
import { db, membershipsTable, usersTable } from "@workspace/db";
import {
  ListMembershipsQueryParams,
  ListMembershipsResponse,
  CreateMembershipBody,
  CreateMembershipResponse,
  GetMyMembershipResponse,
  UpdateMembershipParams,
  UpdateMembershipBody,
  UpdateMembershipResponse,
  CheckoutMembershipParams,
  CheckoutMembershipBody,
  CheckoutMembershipResponse,
  SubmitMembershipKycParams,
  SubmitMembershipKycBody,
  SubmitMembershipKycResponse,
  ReviewMembershipKycParams,
  ReviewMembershipKycBody,
  ReviewMembershipKycResponse,
} from "@workspace/api-zod";
import { isOwnerOrAdmin } from "../middlewares/authz";
import {
  createMembershipCheckoutSession,
  getMembershipFeeCents,
} from "../lib/membershipStripe";
import {
  createFlutterwavePaymentLink,
  isFlutterwaveConfigured,
} from "../lib/flutterwaveClient";
import { getWebBaseUrl } from "../lib/urls";

// Self-service registration is intentionally limited to the tiers actually
// offered on the membership signup form (see membershipStripe.ts fee
// schedule). Other type strings (e.g. legacy "property_owner" applications)
// are assigned out-of-band by an admin, not chosen by the registering user.
const SELF_SERVICE_MEMBERSHIP_TYPES = new Set(["basic", "premium", "corporate"]);

export async function listMemberships(req: Request, res: Response): Promise<void> {
  const query = ListMembershipsQueryParams.safeParse(req.query);
  if (!query.success) {
    res.status(400).json({ error: query.error.message });
    return;
  }

  const rows = query.data.status
    ? await db
        .select()
        .from(membershipsTable)
        .where(eq(membershipsTable.status, query.data.status))
    : await db.select().from(membershipsTable);

  res.json(ListMembershipsResponse.parse(rows));
}

export async function createMembership(req: Request, res: Response) {
  const userId = req.session!.userId;

  // Check if membership already exists
  const existing = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.userId, userId))
    .limit(1);

  if (existing.length > 0) {
    return res.status(400).json({
      error: "Membership already exists",
      membership: existing[0],
    });
  }

  // Create new membership
  const [membership] = await db
    .insert(membershipsTable)
    .values({
      userId,
      type: req.body.type as string, // required NOT NULL in schema
      paymentStatus: "unpaid",
      kycStatus: "not_submitted",
      status: "pending",
      feePaidCents: 0,
    })
    .returning();

  return res.status(201).json({ membership });
}

export async function startMembershipCheckout(req: Request, res: Response) {
  const userId = req.session!.userId;

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.userId, userId))
    .limit(1);

  if (!membership) {
    return res.status(404).json({ error: "Membership not found" });
  }

  // Stripe path
  if (req.body.method === "stripe") {
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const { checkoutUrl, sessionId } = await createMembershipCheckoutSession({
      membershipId: membership.id,
      type: membership.type,
      buyerEmail: user.email,
      feeCents: getMembershipFeeCents(membership.type),
    });

    await db
      .update(membershipsTable)
      .set({ stripeCheckoutSessionId: sessionId })
      .where(eq(membershipsTable.id, membership.id));

    return res.json({ checkoutUrl });
  }

  // Flutterwave path
  if (req.body.method === "flutterwave") {
    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const feeCents = getMembershipFeeCents(membership.type);
    const txRef = `LRMC-MEM-${membership.id}-${Date.now()}`;
    const phone = (req.body?.phone as string | undefined) ?? user.phone ?? "";
    const redirectUrl = `${getWebBaseUrl()}/memberships?checkout=success&source=flutterwave`;

    const checkoutUrl = await createFlutterwavePaymentLink({
      txRef,
      amountUsd: feeCents / 100,
      customerEmail: user.email,
      customerName: user.fullName,
      customerPhone: phone,
      description: `LRMC ${membership.type} membership fee`,
      redirectUrl,
      meta: { membership_id: String(membership.id) },
    });

    await db
      .update(membershipsTable)
      .set({ flutterwaveRef: txRef })
      .where(eq(membershipsTable.id, membership.id));

    return res.json({ checkoutUrl });
  }

  return res.status(400).json({ error: "Invalid payment method" });
}

export async function getMyMembership(req: Request, res: Response): Promise<void> {
  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.userId, req.session.userId!))
    .orderBy(membershipsTable.id)
    .limit(1);

  if (!membership) {
    res.status(404).json({ error: "No membership found" });
    return;
  }

  res.json(GetMyMembershipResponse.parse(membership));
}

export async function getMembership(req: Request, res: Response): Promise<void> {
  const params = UpdateMembershipParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.id, params.data.id));

  if (!membership) {
    res.status(404).json({ error: "Membership not found" });
    return;
  }

  res.json(UpdateMembershipResponse.parse(membership));
}

export async function updateMembership(req: Request, res: Response): Promise<void> {
  const params = UpdateMembershipParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateMembershipBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [membership] = await db
    .update(membershipsTable)
    .set(parsed.data)
    .where(eq(membershipsTable.id, params.data.id))
    .returning();

  if (!membership) {
    res.status(404).json({ error: "Membership not found" });
    return;
  }

  res.json(UpdateMembershipResponse.parse(membership));
}

export async function checkoutMembership(req: Request, res: Response): Promise<void> {
  const params = CheckoutMembershipParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CheckoutMembershipBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.id, params.data.id));

  if (!membership) {
    res.status(404).json({ error: "Membership not found" });
    return;
  }

  if (!isOwnerOrAdmin(req, membership.userId)) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  if (membership.paymentStatus === "paid") {
    res.status(409).json({ error: "Membership fee already paid" });
    return;
  }

  const { checkoutUrl, sessionId } = await createMembershipCheckoutSession({
    membershipId: membership.id,
    type: membership.type,
    buyerEmail: parsed.data.buyerEmail,
    feeCents: getMembershipFeeCents(membership.type),
  });

  await db
    .update(membershipsTable)
    .set({ stripeCheckoutSessionId: sessionId })
    .where(eq(membershipsTable.id, membership.id));

  res.json(CheckoutMembershipResponse.parse({ checkoutUrl }));
}

export async function mobileMoneyCheckout(req: Request, res: Response): Promise<void> {
  if (!isFlutterwaveConfigured()) {
    res.status(503).json({ error: "Mobile money payments are not yet configured. Please contact support." });
    return;
  }

  const params = CheckoutMembershipParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.id, params.data.id));

  if (!membership) {
    res.status(404).json({ error: "Membership not found" });
    return;
  }

  if (!isOwnerOrAdmin(req, membership.userId)) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  if (membership.paymentStatus === "paid") {
    res.status(409).json({ error: "Membership fee already paid" });
    return;
  }

  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.id, membership.userId));

  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const feeCents = getMembershipFeeCents(membership.type);
  if (feeCents === 0) {
    // Free tier — mark paid immediately without going through Flutterwave.
    await db
      .update(membershipsTable)
      .set({ paymentStatus: "paid" })
      .where(eq(membershipsTable.id, membership.id));
    res.json({ checkoutUrl: null, alreadyFree: true });
    return;
  }

  // Unique transaction reference stored on the membership row so the webhook
  // can find it when Flutterwave confirms the payment.
  const txRef = `LRMC-MEM-${membership.id}-${Date.now()}`;

  // Use the phone from the request body if provided (member may want to pay
  // from a different number); fall back to the registered phone.
  const phone = (req.body?.phone as string | undefined) ?? user.phone ?? "";

  const redirectUrl = `${getWebBaseUrl()}/memberships?checkout=success&source=flutterwave`;

  const checkoutUrl = await createFlutterwavePaymentLink({
    txRef,
    amountUsd: feeCents / 100,
    customerEmail: user.email,
    customerName: user.fullName,
    customerPhone: phone,
    description: `LRMC ${membership.type} membership fee`,
    redirectUrl,
    meta: { membership_id: String(membership.id) },
  });

  // Persist txRef so the webhook can match the payment back to this membership.
  await db
    .update(membershipsTable)
    .set({ flutterwaveRef: txRef })
    .where(eq(membershipsTable.id, membership.id));

  res.json({ checkoutUrl });
}

export async function submitMembershipKyc(req: Request, res: Response): Promise<void> {
  const params = SubmitMembershipKycParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = SubmitMembershipKycBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Membership not found" });
    return;
  }

  if (!isOwnerOrAdmin(req, existing.userId)) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  if (existing.paymentStatus !== "paid") {
    res.status(409).json({ error: "Membership fee not paid yet" });
    return;
  }

  const [membership] = await db
    .update(membershipsTable)
    .set({
      kycFullName: parsed.data.fullName,
      kycIdType: parsed.data.idType,
      kycIdNumber: parsed.data.idNumber,
      kycStatus: "pending",
      kycNotes: null,
      kycSubmittedAt: new Date(),
      kycReviewedAt: null,
    })
    .where(eq(membershipsTable.id, params.data.id))
    .returning();

  res.json(SubmitMembershipKycResponse.parse(membership));
}

export async function reviewMembershipKyc(req: Request, res: Response): Promise<void> {
  const params = ReviewMembershipKycParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = ReviewMembershipKycBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Membership not found" });
    return;
  }

  if (existing.kycStatus !== "pending") {
    res.status(409).json({ error: "No pending KYC submission to review" });
    return;
  }

  const approved = parsed.data.action === "approve";

  const [membership] = await db
    .update(membershipsTable)
    .set({
      kycStatus: approved ? "approved" : "rejected",
      kycNotes: parsed.data.notes ?? null,
      kycReviewedAt: new Date(),
      status: approved ? "active" : existing.status,
    })
    .where(eq(membershipsTable.id, params.data.id))
    .returning();

  res.json(ReviewMembershipKycResponse.parse(membership));
}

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
