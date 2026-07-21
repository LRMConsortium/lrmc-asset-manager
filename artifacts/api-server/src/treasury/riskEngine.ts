/**
 * Risk Engine — data layer for risk event management.
 * Staff flags, Admin resolves, Founder oversees.
 */
import { z } from "zod";
import { desc, eq } from "drizzle-orm";
import { db, riskEventsTable } from "@workspace/db";

export const FlagRiskSchema = z.object({
  severity: z.enum(["low", "medium", "high", "critical"]),
  category: z.enum(["liquidity", "fraud", "compliance", "volatility"]),
  description: z.string().min(5, "Description must be at least 5 characters"),
});

export async function getRiskEvents(status?: string) {
  const rows = await db
    .select()
    .from(riskEventsTable)
    .orderBy(desc(riskEventsTable.createdAt))
    .limit(500);
  if (status && status !== "all") return rows.filter((r) => r.status === status);
  return rows;
}

export async function flagRiskEvent(data: z.infer<typeof FlagRiskSchema>) {
  const [event] = await db
    .insert(riskEventsTable)
    .values({ ...data, status: "open" })
    .returning();
  return event;
}

export async function updateRiskEventStatus(id: number, status: "monitoring" | "resolved") {
  const [event] = await db
    .update(riskEventsTable)
    .set({ status })
    .where(eq(riskEventsTable.id, id))
    .returning();
  if (!event) throw new Error(`Risk event #${id} not found`);
  return event;
}

export async function getRiskAggregate() {
  const events = await db.select().from(riskEventsTable);
  return {
    total: events.length,
    open: events.filter((e) => e.status === "open").length,
    monitoring: events.filter((e) => e.status === "monitoring").length,
    resolved: events.filter((e) => e.status === "resolved").length,
    critical: events.filter((e) => e.severity === "critical" && e.status !== "resolved").length,
    high: events.filter((e) => e.severity === "high" && e.status === "open").length,
  };
}
