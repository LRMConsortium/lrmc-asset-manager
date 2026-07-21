/**
 * Property Registry Engine — Founder-exclusive registry rule governance.
 * Defines and enforces property registry rules across jurisdictions.
 */
import { db } from "@workspace/db";
import { founderPropertyRegistryTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

const ENFORCEMENT = ["advisory", "standard", "mandatory", "absolute"] as const;

export const CreateRegistryRuleSchema = z.object({
  ruleName:         z.string().min(3).max(200),
  ruleScope:        z.enum(["residential", "commercial", "land", "construction", "all"]),
  enforcementLevel: z.enum(ENFORCEMENT).default("standard"),
  region:           z.string().min(2).max(100).default("Global"),
  status:           z.enum(["draft", "active", "deactivated"]).default("draft"),
});

export const UpdateRegistryRuleSchema = z.object({
  ruleId:           z.coerce.number().int().positive(),
  enforcementLevel: z.enum(ENFORCEMENT).optional(),
  region:           z.string().min(2).max(100).optional(),
  status:           z.enum(["draft", "active", "deactivated"]).optional(),
});

export const RuleIdSchema = z.object({
  ruleId: z.coerce.number().int().positive(),
});

export async function listRegistryRules() {
  return db.select().from(founderPropertyRegistryTable).orderBy(desc(founderPropertyRegistryTable.createdAt));
}

export async function createRegistryRule(
  params: z.infer<typeof CreateRegistryRuleSchema>,
  founderId: number,
) {
  const [row] = await db
    .insert(founderPropertyRegistryTable)
    .values({ ...params, createdBy: founderId })
    .returning();
  return row;
}

export async function updateRegistryRule(
  ruleId: number,
  updates: Omit<z.infer<typeof UpdateRegistryRuleSchema>, "ruleId">,
) {
  const patch: Record<string, unknown> = {};
  if (updates.enforcementLevel !== undefined) patch.enforcementLevel = updates.enforcementLevel;
  if (updates.region           !== undefined) patch.region           = updates.region;
  if (updates.status           !== undefined) patch.status           = updates.status;

  const [row] = await db
    .update(founderPropertyRegistryTable)
    .set(patch)
    .where(eq(founderPropertyRegistryTable.id, ruleId))
    .returning();
  if (!row) throw new Error(`Registry rule ${ruleId} not found`);
  return row;
}

export async function activateRegistryRule(ruleId: number) {
  return updateRegistryRule(ruleId, { status: "active" });
}

export async function deactivateRegistryRule(ruleId: number) {
  return updateRegistryRule(ruleId, { status: "deactivated" });
}
