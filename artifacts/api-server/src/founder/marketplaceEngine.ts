/**
 * Marketplace Engine — Founder-exclusive marketplace governance.
 * Controls marketplace policies, fee structures, and regional feature flags.
 */
import { db } from "@workspace/db";
import { founderMarketplacePoliciesTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

export const CreateMarketplacePolicySchema = z.object({
  policyName:   z.string().min(3).max(200),
  description:  z.string().min(10),
  feeStructure: z.string().min(2).max(500).default("Standard: 2.5% platform fee"),
  region:       z.string().min(2).max(100).default("Global"),
  status:       z.enum(["draft", "active", "deactivated"]).default("draft"),
});

export const UpdateMarketplacePolicySchema = z.object({
  policyId:     z.coerce.number().int().positive(),
  feeStructure: z.string().min(2).max(500).optional(),
  region:       z.string().min(2).max(100).optional(),
  status:       z.enum(["draft", "active", "deactivated"]).optional(),
});

export const PolicyIdSchema = z.object({
  policyId: z.coerce.number().int().positive(),
});

export async function listMarketplacePolicies() {
  return db
    .select()
    .from(founderMarketplacePoliciesTable)
    .orderBy(desc(founderMarketplacePoliciesTable.createdAt));
}

export async function createMarketplacePolicy(
  params: z.infer<typeof CreateMarketplacePolicySchema>,
  founderId: number,
) {
  const [row] = await db
    .insert(founderMarketplacePoliciesTable)
    .values({ ...params, createdBy: founderId })
    .returning();
  return row;
}

export async function updateMarketplacePolicy(
  policyId: number,
  updates: Omit<z.infer<typeof UpdateMarketplacePolicySchema>, "policyId">,
) {
  const patch: Record<string, unknown> = {};
  if (updates.feeStructure !== undefined) patch.feeStructure = updates.feeStructure;
  if (updates.region       !== undefined) patch.region       = updates.region;
  if (updates.status       !== undefined) patch.status       = updates.status;

  const [row] = await db
    .update(founderMarketplacePoliciesTable)
    .set(patch)
    .where(eq(founderMarketplacePoliciesTable.id, policyId))
    .returning();
  if (!row) throw new Error(`Marketplace policy ${policyId} not found`);
  return row;
}

export async function activateMarketplacePolicy(policyId: number) {
  return updateMarketplacePolicy(policyId, { status: "active" });
}

export async function deactivateMarketplacePolicy(policyId: number) {
  return updateMarketplacePolicy(policyId, { status: "deactivated" });
}
