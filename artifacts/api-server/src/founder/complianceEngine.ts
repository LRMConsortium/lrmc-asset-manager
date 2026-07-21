/**
 * Compliance Engine — institutional compliance case management.
 * Sources: treasury, documents, marketplace, youth, property.
 */
import { db } from "@workspace/db";
import { founderComplianceCases } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

export const OpenCaseSchema = z.object({
  source:   z.enum(["treasury", "documents", "marketplace", "youth", "property"]),
  summary:  z.string().min(4),
  severity: z.enum(["low", "medium", "high", "critical"]).default("medium"),
});
export type OpenCaseInput = z.infer<typeof OpenCaseSchema>;

export const ResolveCaseSchema = z.object({
  caseId:          z.number().int().positive(),
  resolutionNotes: z.string().min(4),
  severity:        z.enum(["low", "medium", "high", "critical"]).optional(),
});
export type ResolveCaseInput = z.infer<typeof ResolveCaseSchema>;

export const PolicyLinkSchema = z.object({
  caseId:   z.number().int().positive(),
  policyId: z.number().int().positive(),
});

export async function listComplianceCases() {
  return db
    .select()
    .from(founderComplianceCases)
    .orderBy(desc(founderComplianceCases.createdAt));
}

export async function openComplianceCase(data: OpenCaseInput, createdBy: number) {
  const [row] = await db
    .insert(founderComplianceCases)
    .values({ ...data, status: "open", createdBy })
    .returning();
  return row;
}

export async function resolveComplianceCase(data: ResolveCaseInput) {
  const updates: Partial<typeof founderComplianceCases.$inferInsert> = {
    status:          "resolved",
    resolutionNotes: data.resolutionNotes,
    updatedAt:       new Date(),
  };
  if (data.severity) updates.severity = data.severity;
  const [row] = await db
    .update(founderComplianceCases)
    .set(updates)
    .where(eq(founderComplianceCases.id, data.caseId))
    .returning();
  if (!row) throw new Error(`Compliance case ${data.caseId} not found`);
  return row;
}

export async function linkCaseToPolicy(caseId: number, policyId: number) {
  const [row] = await db
    .update(founderComplianceCases)
    .set({ linkedPolicyId: policyId, updatedAt: new Date() })
    .where(eq(founderComplianceCases.id, caseId))
    .returning();
  if (!row) throw new Error(`Compliance case ${caseId} not found`);
  return row;
}
