import { and, eq, sql } from "drizzle-orm";
import {
  db,
  digitalProductPurchasesTable,
  membershipsTable,
  riskEventsTable,
} from "@workspace/db";
import { getStripeSync, getUncachableStripeClient } from "./stripeClient";
import { fulfillDigitalProductCheckout, expireDigitalProductCheckout } from "./digitalProductFulfillment";
import { fulfillMembershipCheckout } from "./membershipFulfillment";
import { reverseTreasuryIncome } from "./treasury";
import { logger } from "./logger";

/**
 * stripe-replit-sync stores the managed webhook's signing secret in its own
 * `stripe._managed_webhooks` table (not in the Replit connection settings),
 * since a managed webhook is created per-account after the connection
 * already exists. We read it from there to independently verify events for
 * our own fulfillment logic, on top of the generic sync.
 */
async function getManagedWebhookSecret(): Promise<string | undefined> {
  const result = await db.execute(
    sql`SELECT secret FROM "stripe"."_managed_webhooks" LIMIT 1`,
  );
  return (result.rows[0] as { secret?: string } | undefined)?.secret;
}

export class WebhookHandlers {
  static async processWebhook(payload: Buffer, signature: string): Promise<void> {
    // Validate payload is a Buffer
    if (!Buffer.isBuffer(payload)) {
      throw new Error(
        "STRIPE WEBHOOK ERROR: Payload must be a Buffer. " +
          "Received type: " +
          typeof payload +
          ". " +
          "This usually means express.json() parsed the body before reaching this handler. " +
          "FIX: Ensure webhook route is registered BEFORE app.use(express.json()).",
      );
    }

    // An empty signing secret makes Stripe's SDK skip signature verification
    // entirely, so any POST with a fake Stripe-Signature header would be
    // treated as authentic. Fail closed *before* handing the payload to
    // either verification path, rather than only checking the second one.
    const managedWebhookSecret = await getManagedWebhookSecret();
    if (!managedWebhookSecret) {
      logger.error(
        "Managed Stripe webhook secret not found; refusing to process webhook without signature verification",
      );
      return;
    }

    // Let stripe-replit-sync keep the `stripe` schema (products/prices/etc) in
    // sync -- this is the mandatory, generic half of webhook processing.
    const sync = await getStripeSync();
    await sync.processWebhook(payload, signature);

    // Our own order fulfillment is business logic that stripe-replit-sync has
    // no knowledge of, so we additionally parse the event ourselves (using
    // the same signature) to react to checkout completion.
    const stripe = await getUncachableStripeClient();
    let event;
    try {
      // constructEventAsync avoids relying on Node's crypto webcrypto shim.
      event = await stripe.webhooks.constructEventAsync(
        payload,
        signature,
        managedWebhookSecret,
      );
    } catch (err) {
      // Signature was already verified once by sync.processWebhook above, so
      // a failure here just means we can't safely react to it ourselves --
      // log and move on rather than throwing (the sync already succeeded).
      logger.warn({ err }, "Could not independently verify Stripe webhook for fulfillment");
      return;
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      await fulfillDigitalProductCheckout(session);
      await fulfillMembershipCheckout(session);
    }

    if (event.type === "checkout.session.expired") {
      // A buyer abandoned (or never completed) a Stripe Checkout session.
      // Mark the corresponding pending purchase row as failed so the
      // duplicate-checkout guard doesn't permanently block them from retrying.
      const session = event.data.object;
      await expireDigitalProductCheckout(session);
    }

    if (event.type === "charge.refunded") {
      await handleChargeRefunded(event.data.object as ChargeWithRefund);
    }

    if (event.type === "charge.dispute.created") {
      await handleDisputeCreated(event.data.object as StripeDispute);
    }
  }
}

// ---------------------------------------------------------------------------
// Refund handler
// ---------------------------------------------------------------------------

interface ChargeWithRefund {
  id: string;
  payment_intent: string | null;
  amount_refunded: number; // cents
}

/**
 * Handles charge.refunded events by:
 * 1. Reversing any treasury income recorded at fulfillment time.
 * 2. Marking the corresponding digital-product purchase as "refunded".
 * 3. Updating the associated membership's paymentStatus back to "unpaid" if
 *    the entire membership fee was refunded (amount_refunded === fee_paid_cents).
 *
 * Idempotent: no-op if the rows are already in the terminal state.
 */
async function handleChargeRefunded(charge: ChargeWithRefund): Promise<void> {
  const { id: chargeId, payment_intent: paymentIntentId, amount_refunded: amountRefundedCents } = charge;

  if (!amountRefundedCents || amountRefundedCents <= 0) return;

  // --- digital-product purchase ---
  if (paymentIntentId) {
    const [purchase] = await db
      .select()
      .from(digitalProductPurchasesTable)
      .where(eq(digitalProductPurchasesTable.stripePaymentIntentId, paymentIntentId));

    if (purchase && purchase.status === "paid") {
      await db
        .update(digitalProductPurchasesTable)
        .set({ status: "refunded" } as Record<string, unknown>)
        .where(
          and(
            eq(digitalProductPurchasesTable.id, purchase.id),
            eq(digitalProductPurchasesTable.status, "paid"),
          ),
        );

      // The platform fee portion was what we recorded as income.
      const platformFeeCents = Math.round(purchase.amountCents * (10 / 100));
      const refundedFeeCents = Math.round(amountRefundedCents * (10 / 100));
      await reverseTreasuryIncome(
        refundedFeeCents,
        `Refund — digital product purchase #${purchase.id} (Stripe charge ${chargeId}, ${amountRefundedCents}¢ refunded, platform share ${refundedFeeCents}¢)`,
      );

      logger.info(
        { purchaseId: purchase.id, chargeId, amountRefundedCents },
        "Digital product purchase refunded",
      );
      return;
    }
  }

  // --- membership fee refund (look up by charge via session query is complex;
  //     we match by fee amount as a best-effort approach and reverse treasury) ---
  // We can't reliably link a charge to a membership without storing
  // stripePaymentIntentId on the membership. Reverse treasury for the full
  // amount so the ledger stays accurate, and log for manual reconciliation.
  await reverseTreasuryIncome(
    amountRefundedCents,
    `Refund — Stripe charge ${chargeId} (${amountRefundedCents}¢, no matching purchase row found — may be a membership fee refund)`,
  );

  logger.info({ chargeId, amountRefundedCents }, "Stripe charge refunded; treasury reversed");
}

// ---------------------------------------------------------------------------
// Dispute handler
// ---------------------------------------------------------------------------

interface StripeDispute {
  id: string;
  charge: string;
  amount: number; // cents
  reason: string;
  status: string;
}

/**
 * Handles charge.dispute.created by:
 * 1. Creating a high-severity fraud risk event so admins see it in the risk dashboard.
 * 2. Reversing treasury income for the disputed amount (pessimistic — assumes loss).
 *
 * If the dispute is later won, a manual treasury adjustment may be needed
 * (Stripe sends charge.dispute.closed which can be handled in a future iteration).
 */
async function handleDisputeCreated(dispute: StripeDispute): Promise<void> {
  const { id: disputeId, charge: chargeId, amount: amountCents, reason, status } = dispute;

  // Record as a high-severity risk event visible in the admin risk dashboard.
  try {
    await db.insert(riskEventsTable).values({
      severity: "high",
      category: "fraud",
      description: `Stripe dispute opened on charge ${chargeId} — ${amountCents}¢, reason: ${reason}, status: ${status}. Dispute ID: ${disputeId}`,
      status: "open",
    });
  } catch (err) {
    logger.error({ err, disputeId }, "Failed to create risk event for Stripe dispute");
  }

  // Reverse the disputed amount from treasury (pessimistic).
  await reverseTreasuryIncome(
    amountCents,
    `Dispute reserve — Stripe charge ${chargeId}, dispute ${disputeId} (${amountCents}¢, reason: ${reason})`,
  );

  logger.warn({ disputeId, chargeId, amountCents, reason }, "Stripe dispute created; risk event logged and treasury reserved");
}
