/**
 * Settlement Engine — data layer for settlement pipeline.
 * Admin settles manually, Founder runs batch.
 */
import { desc, eq, inArray } from "drizzle-orm";
import { db, settlementObligationsTable } from "@workspace/db";

export async function getSettlements(status?: string) {
  const rows = await db
    .select()
    .from(settlementObligationsTable)
    .orderBy(desc(settlementObligationsTable.id))
    .limit(500);
  if (status && status !== "all") return rows.filter((r) => r.status === status);
  return rows;
}

export async function runBatchSettlement() {
  const pending = await db
    .select()
    .from(settlementObligationsTable)
    .where(eq(settlementObligationsTable.status, "pending"));
  if (pending.length === 0) return { settled: 0, totalCents: 0 };
  const ids = pending.map((p) => p.id);
  await db
    .update(settlementObligationsTable)
    .set({ status: "settled" })
    .where(inArray(settlementObligationsTable.id, ids));
  return {
    settled: pending.length,
    totalCents: pending.reduce((s, p) => s + p.amountCents, 0),
  };
}

export async function manualSettle(id: number) {
  const [obligation] = await db
    .update(settlementObligationsTable)
    .set({ status: "settled" })
    .where(eq(settlementObligationsTable.id, id))
    .returning();
  if (!obligation) throw new Error(`Settlement obligation #${id} not found`);
  return obligation;
}

export async function getSettlementAggregate() {
  const rows = await db.select().from(settlementObligationsTable);
  const pending = rows.filter((r) => r.status === "pending");
  return {
    total: rows.length,
    pending: pending.length,
    settled: rows.filter((r) => r.status === "settled").length,
    overdue: rows.filter((r) => r.status === "overdue").length,
    pendingCents: pending.reduce((s, r) => s + r.amountCents, 0),
  };
}
