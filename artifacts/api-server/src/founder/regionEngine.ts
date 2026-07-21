/**
 * Region Expansion Engine — Founder-exclusive geographic and jurisdictional management.
 * Controls where LRMC operates, treasury limits, compliance levels, and data residency per region.
 */
import { db } from "@workspace/db";
import { founderRegionsTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

export const AddRegionSchema = z.object({
  name:               z.string().min(2).max(100),
  code:               z.string().min(2).max(10).toUpperCase(),
  treasuryLimitCents: z.number().int().nonnegative().default(0),
  complianceLevel:    z.enum(["minimal", "standard", "enhanced", "strict"]).default("standard"),
  dataResidency:      z.enum(["shared", "local", "sovereign"]).default("shared"),
});

export const ConfigRegionSchema = z.object({
  regionId:           z.coerce.number().int().positive(),
  treasuryLimitCents: z.number().int().nonnegative().optional(),
  complianceLevel:    z.enum(["minimal", "standard", "enhanced", "strict"]).optional(),
  dataResidency:      z.enum(["shared", "local", "sovereign"]).optional(),
});

export const RegionIdSchema = z.object({
  regionId: z.coerce.number().int().positive(),
});

export async function listRegions() {
  return db
    .select()
    .from(founderRegionsTable)
    .orderBy(desc(founderRegionsTable.createdAt));
}

export async function addRegion(params: z.infer<typeof AddRegionSchema>) {
  const [row] = await db
    .insert(founderRegionsTable)
    .values({
      name:               params.name,
      code:               params.code,
      status:             "planned",
      treasuryLimitCents: params.treasuryLimitCents ?? 0,
      complianceLevel:    params.complianceLevel ?? "standard",
      dataResidency:      params.dataResidency ?? "shared",
    })
    .returning();
  return row;
}

export async function configRegion(
  regionId: number,
  updates: Omit<z.infer<typeof ConfigRegionSchema>, "regionId">,
  before: Record<string, unknown>,
) {
  const patch: Partial<typeof founderRegionsTable.$inferInsert> = {};
  if (updates.treasuryLimitCents !== undefined) patch.treasuryLimitCents = updates.treasuryLimitCents;
  if (updates.complianceLevel    !== undefined) patch.complianceLevel    = updates.complianceLevel;
  if (updates.dataResidency      !== undefined) patch.dataResidency      = updates.dataResidency;

  const [row] = await db
    .update(founderRegionsTable)
    .set(patch)
    .where(eq(founderRegionsTable.id, regionId))
    .returning();
  if (!row) throw new Error(`Region ${regionId} not found`);
  return { after: row, before };
}

export async function deactivateRegion(regionId: number) {
  const [row] = await db
    .update(founderRegionsTable)
    .set({ status: "deactivated" })
    .where(eq(founderRegionsTable.id, regionId))
    .returning();
  if (!row) throw new Error(`Region ${regionId} not found`);
  return row;
}

export async function activateRegion(regionId: number) {
  const [row] = await db
    .update(founderRegionsTable)
    .set({ status: "active" })
    .where(eq(founderRegionsTable.id, regionId))
    .returning();
  if (!row) throw new Error(`Region ${regionId} not found`);
  return row;
}
