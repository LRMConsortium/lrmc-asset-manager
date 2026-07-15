import { eq, sql } from "drizzle-orm";
import {
  db,
  digitalProductsTable,
  treasuryAccountsTable,
  treasuryTransactionsTable,
  settlementObligationsTable,
} from "@workspace/db";
import { logger } from "./logger";

/** Platform takes 10% on every digital-product sale; seller receives 90%. */
export const PLATFORM_FEE_PCT = 10;

// ---------------------------------------------------------------------------
// Internal helpers
// ---------------------------------------------------------------------------

/**
 * Finds the USD reserve treasury account by type, creating it if it does not
 * yet exist. Returned value is the account's primary key.
 */
async function getOrCreateUsdReserveAccountId(): Promise<number> {
  const [existing] = await db
    .select({ id: treasuryAccountsTable.id })
    .from(treasuryAccountsTable)
    .where(eq(treasuryAccountsTable.type, "usd_reserve"));

  if (existing) return existing.id;

  const [created] = await db
    .insert(treasuryAccountsTable)
    .values({
      name: "USD Reserve",
      currency: "USD",
      balanceCents: 0,
      type: "usd_reserve",
    })
    .returning({ id: treasuryAccountsTable.id });

  return created.id;
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

/**
 * Records a fee_revenue transaction and increments the USD reserve balance.
 *
 * Treasury recording failures must NOT block order fulfillment — we catch and
 * log so a temporary DB hiccup doesn't roll back a real payment. The ledger
 * can be reconciled manually if needed.
 */
export async function recordTreasuryIncome(
  amountCents: number,
  description: string,
): Promise<void> {
  if (amountCents <= 0) return;

  try {
    const accountId = await getOrCreateUsdReserveAccountId();

    await db.transaction(async (tx) => {
      await tx.insert(treasuryTransactionsTable).values({
        accountId,
        type: "fee_revenue",
        amountCents,
        description,
      });

      await tx
        .update(treasuryAccountsTable)
        .set({
          balanceCents: sql`${treasuryAccountsTable.balanceCents} + ${amountCents}`,
        })
        .where(eq(treasuryAccountsTable.id, accountId));
    });
  } catch (err) {
    logger.error(
      { err, amountCents, description },
      "Failed to record treasury income; payment was still fulfilled — manual reconciliation may be required",
    );
  }
}

/**
 * Reverses previously-recorded income by inserting a withdrawal transaction
 * and decrementing the USD reserve balance. Used for refunds and dispute losses.
 */
export async function reverseTreasuryIncome(
  amountCents: number,
  description: string,
): Promise<void> {
  if (amountCents <= 0) return;

  try {
    const accountId = await getOrCreateUsdReserveAccountId();

    await db.transaction(async (tx) => {
      await tx.insert(treasuryTransactionsTable).values({
        accountId,
        type: "withdrawal",
        amountCents,
        description,
      });

      await tx
        .update(treasuryAccountsTable)
        .set({
          balanceCents: sql`${treasuryAccountsTable.balanceCents} - ${amountCents}`,
        })
        .where(eq(treasuryAccountsTable.id, accountId));
    });
  } catch (err) {
    logger.error(
      { err, amountCents, description },
      "Failed to reverse treasury income",
    );
  }
}

/**
 * Creates a settlement obligation for the seller's share of a digital-product
 * sale. The platform keeps PLATFORM_FEE_PCT percent; the rest is owed to the
 * seller and shown in the admin settlements dashboard.
 *
 * Due date defaults to 30 days from today (ISO YYYY-MM-DD).
 */
export async function createSellerSettlementObligation(
  productId: number,
  purchaseId: number,
  totalAmountCents: number,
): Promise<void> {
  if (totalAmountCents <= 0) return;

  const sellerShareCents = Math.round(
    totalAmountCents * ((100 - PLATFORM_FEE_PCT) / 100),
  );

  // Resolve the seller's display name from the product record.
  const [product] = await db
    .select({ title: digitalProductsTable.title, sellerId: digitalProductsTable.sellerId })
    .from(digitalProductsTable)
    .where(eq(digitalProductsTable.id, productId));

  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 30);
  const dueDateStr = dueDate.toISOString().slice(0, 10); // YYYY-MM-DD

  try {
    await db.insert(settlementObligationsTable).values({
      description: `Seller payout: "${product?.title ?? `Product #${productId}`}" — purchase #${purchaseId} (seller #${product?.sellerId ?? "unknown"}, ${100 - PLATFORM_FEE_PCT}% share)`,
      amountCents: sellerShareCents,
      dueDate: dueDateStr,
      status: "pending",
    });
  } catch (err) {
    logger.error(
      { err, productId, purchaseId, totalAmountCents },
      "Failed to create seller settlement obligation",
    );
  }
}
