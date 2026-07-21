/**
 * Treasury Engine — data layer
 * Called only by treasuryRoutes.ts. No direct HTTP awareness.
 */
import { desc, eq, sql } from "drizzle-orm";
import {
  db,
  treasuryAccountsTable,
  treasuryTransactionsTable,
  liquiditySnapshotsTable,
  riskEventsTable,
  settlementObligationsTable,
  membershipsTable,
} from "@workspace/db";

/* ── Overview ─────────────────────────────────────────────────────────────── */

export async function getTreasuryOverview() {
  const [usd] = await db
    .select()
    .from(treasuryAccountsTable)
    .where(eq(treasuryAccountsTable.type, "usd_reserve"));
  const [gmd] = await db
    .select()
    .from(treasuryAccountsTable)
    .where(eq(treasuryAccountsTable.type, "gmd_operational"));

  const [snapshot] = await db
    .select()
    .from(liquiditySnapshotsTable)
    .orderBy(desc(liquiditySnapshotsTable.createdAt))
    .limit(1);

  const [{ openRisk }] = await db
    .select({ openRisk: sql<number>`count(*)::int` })
    .from(riskEventsTable)
    .where(eq(riskEventsTable.status, "open"));

  const [{ pendingCents }] = await db
    .select({
      pendingCents: sql<number>`coalesce(sum(${settlementObligationsTable.amountCents}), 0)::int`,
    })
    .from(settlementObligationsTable)
    .where(eq(settlementObligationsTable.status, "pending"));

  const recent = await db
    .select()
    .from(treasuryTransactionsTable)
    .orderBy(desc(treasuryTransactionsTable.createdAt))
    .limit(10);

  const accounts = await db.select().from(treasuryAccountsTable);

  return {
    usdBalanceCents: usd?.balanceCents ?? 0,
    gmdBalanceCents: gmd?.balanceCents ?? 0,
    reserveRatio: snapshot?.reserveRatio ?? 0,
    openRiskEvents: openRisk,
    pendingSettlementsCents: pendingCents,
    recentTransactions: recent,
    accounts,
  };
}

/* ── Ledger ───────────────────────────────────────────────────────────────── */

export async function getTreasuryLedger(type?: string) {
  const rows = await db
    .select()
    .from(treasuryTransactionsTable)
    .orderBy(desc(treasuryTransactionsTable.createdAt))
    .limit(500);
  if (type && type !== "all") return rows.filter((r) => r.type === type);
  return rows;
}

/* ── Allocate (Founder) ───────────────────────────────────────────────────── */

export async function allocateFunds(
  sourceType: string,
  destType: string,
  amountCents: number,
  description: string,
) {
  const [src] = await db
    .select()
    .from(treasuryAccountsTable)
    .where(eq(treasuryAccountsTable.type, sourceType));
  const [dst] = await db
    .select()
    .from(treasuryAccountsTable)
    .where(eq(treasuryAccountsTable.type, destType));

  if (!src || !dst) throw new Error("Account not found");
  if (src.balanceCents < amountCents) throw new Error("Insufficient balance in source account");

  await db.transaction(async (tx) => {
    await tx
      .update(treasuryAccountsTable)
      .set({ balanceCents: sql`${treasuryAccountsTable.balanceCents} - ${amountCents}` })
      .where(eq(treasuryAccountsTable.id, src.id));
    await tx
      .update(treasuryAccountsTable)
      .set({ balanceCents: sql`${treasuryAccountsTable.balanceCents} + ${amountCents}` })
      .where(eq(treasuryAccountsTable.id, dst.id));
    await tx.insert(treasuryTransactionsTable).values({
      accountId: src.id,
      type: "withdrawal",
      amountCents,
      description: `[Allocation out → ${dst.name}] ${description}`,
    });
    await tx.insert(treasuryTransactionsTable).values({
      accountId: dst.id,
      type: "deposit",
      amountCents,
      description: `[Allocation in ← ${src.name}] ${description}`,
    });
  });
}

/* ── Adjust (Founder) ─────────────────────────────────────────────────────── */

export async function adjustBalance(
  accountType: string,
  amountCents: number,
  description: string,
  direction: "credit" | "debit",
) {
  const [account] = await db
    .select()
    .from(treasuryAccountsTable)
    .where(eq(treasuryAccountsTable.type, accountType));
  if (!account) throw new Error("Account not found");

  const delta = direction === "credit" ? amountCents : -amountCents;
  await db.transaction(async (tx) => {
    await tx
      .update(treasuryAccountsTable)
      .set({ balanceCents: sql`${treasuryAccountsTable.balanceCents} + ${delta}` })
      .where(eq(treasuryAccountsTable.id, account.id));
    await tx.insert(treasuryTransactionsTable).values({
      accountId: account.id,
      type: direction === "credit" ? "deposit" : "withdrawal",
      amountCents,
      description: `[Manual ${direction}] ${description}`,
    });
  });
}

/* ── Member Finance ───────────────────────────────────────────────────────── */

export async function getMemberFinanceSummary(userId: number) {
  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.userId, userId));

  return {
    membership: membership ?? null,
    totalPaidCents: membership?.feePaidCents ?? 0,
    paymentStatus: membership?.paymentStatus ?? "unpaid",
    membershipStatus: membership?.status ?? "none",
    membershipType: membership?.type ?? null,
    kycStatus: membership?.kycStatus ?? "not_submitted",
  };
}
