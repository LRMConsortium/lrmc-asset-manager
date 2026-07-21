/**
 * Policy Engine — Founder-exclusive policy management.
 * Creates, enforces, and revokes institutional policies across all LRMC subsystems.
 */
import { db } from "@workspace/db";
import { founderPoliciesTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

export const CreatePolicySchema = z.object({
  name:    z.string().min(3).max(200),
  scope:   z.enum(["members", "staff", "treasury", "documents", "regions", "system"]),
  content: z.string().min(10),
});

export const PolicyIdSchema = z.object({
  policyId: z.coerce.number().int().positive(),
});

export async function listPolicies() {
  return db
    .select()
    .from(founderPoliciesTable)
    .orderBy(desc(founderPoliciesTable.createdAt));
}

export async function createPolicy(
  params: z.infer<typeof CreatePolicySchema>,
  founderId: number,
) {
  const [row] = await db
    .insert(founderPoliciesTable)
    .values({
      name:      params.name,
      scope:     params.scope,
      content:   params.content,
      status:    "draft",
      createdBy: founderId,
    })
    .returning();
  return row;
}

export async function enforcePolicy(policyId: number) {
  const [row] = await db
    .update(founderPoliciesTable)
    .set({ status: "active", enforcedAt: new Date() })
    .where(eq(founderPoliciesTable.id, policyId))
    .returning();
  if (!row) throw new Error(`Policy ${policyId} not found`);
  return row;
}

export async function revokePolicy(policyId: number) {
  const [row] = await db
    .update(founderPoliciesTable)
    .set({ status: "revoked", revokedAt: new Date() })
    .where(eq(founderPoliciesTable.id, policyId))
    .returning();
  if (!row) throw new Error(`Policy ${policyId} not found`);
  return row;
}
