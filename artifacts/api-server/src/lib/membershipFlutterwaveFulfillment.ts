import { and, eq } from "drizzle-orm";
import { db, membershipsTable } from "@workspace/db";
import { verifyFlutterwaveTransaction } from "./flutterwaveClient";
import { logger } from "./logger";
import { recordTreasuryIncome } from "./treasury";

/**
 * Marks a membership's fee as paid after a successful Flutterwave mobile money
 * payment. Mirrors the pattern in membershipFulfillment.ts (Stripe).
 *
 * Idempotent: safe to call more than once for the same txRef (Flutterwave
 * retries webhooks; the update's WHERE clause guards against double-apply).
 */
export async function fulfillMobileMoneyyMembership(
  flwTransactionId: string | number,
  txRef: string,
): Promise<void> {
  // Always verify with Flutterwave before fulfilling — never trust the webhook
  // body alone, since it could be replayed or spoofed.
  let verified;
  try {
    verified = await verifyFlutterwaveTransaction(flwTransactionId);
  } catch (err) {
    logger.error({ err, txRef, flwTransactionId }, "Flutterwave transaction verify failed; skipping fulfillment");
    return;
  }

  if (verified.status !== "successful") {
    logger.warn(
      { txRef, status: verified.status, flwTransactionId },
      "Flutterwave transaction not successful; skipping fulfillment",
    );
    return;
  }

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.flutterwaveRef, txRef));

  if (!membership) {
    logger.warn({ txRef, flwTransactionId }, "No membership found for Flutterwave txRef");
    return;
  }

  if (membership.paymentStatus === "paid") return; // already fulfilled — idempotent

  const feePaidCents = Math.round(verified.amount * 100);

  // Atomically claim the unpaid → paid transition.
  const [updated] = await db
    .update(membershipsTable)
    .set({
      paymentStatus: "paid",
      // Store the amount in cents (Flutterwave returns USD dollars)
      feePaidCents,
    })
    .where(
      and(
        eq(membershipsTable.id, membership.id),
        eq(membershipsTable.paymentStatus, "unpaid"),
        eq(membershipsTable.flutterwaveRef, txRef),
      ),
    )
    .returning();

  if (!updated) return; // another concurrent delivery claimed it first

  logger.info({ membershipId: membership.id, txRef, amount: verified.amount }, "Mobile money membership fulfilled");

  // Record income in the treasury ledger — after fulfillment, non-blocking.
  if (feePaidCents > 0) {
    await recordTreasuryIncome(
      feePaidCents,
      `Membership fee — membership #${membership.id} (Flutterwave txRef ${txRef})`,
    );
  }
}
