/**
 * Youth Employment Engine — Founder-exclusive program management.
 * Governs youth employment programs across LRMC regions.
 */
import { db } from "@workspace/db";
import { founderYouthProgramsTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

const STATUSES = ["draft", "active", "paused", "retired"] as const;

export const CreateYouthProgramSchema = z.object({
  title:           z.string().min(3).max(200),
  description:     z.string().min(10),
  region:          z.string().min(2).max(100).default("Global"),
  complianceLevel: z.enum(["minimal", "standard", "enhanced", "strict"]).default("standard"),
  status:          z.enum(STATUSES).default("draft"),
});

export const UpdateYouthStatusSchema = z.object({
  programId: z.coerce.number().int().positive(),
  status:    z.enum(STATUSES),
});

export const AssignYouthRegionSchema = z.object({
  programId: z.coerce.number().int().positive(),
  region:    z.string().min(2).max(100),
});

export const SetYouthComplianceSchema = z.object({
  programId:       z.coerce.number().int().positive(),
  complianceLevel: z.enum(["minimal", "standard", "enhanced", "strict"]),
});

export async function listYouthPrograms() {
  return db.select().from(founderYouthProgramsTable).orderBy(desc(founderYouthProgramsTable.createdAt));
}

export async function createYouthProgram(
  params: z.infer<typeof CreateYouthProgramSchema>,
  founderId: number,
) {
  const [row] = await db
    .insert(founderYouthProgramsTable)
    .values({ ...params, createdBy: founderId })
    .returning();
  return row;
}

export async function updateYouthStatus(programId: number, status: string) {
  const [row] = await db
    .update(founderYouthProgramsTable)
    .set({ status })
    .where(eq(founderYouthProgramsTable.id, programId))
    .returning();
  if (!row) throw new Error(`Youth program ${programId} not found`);
  return row;
}

export async function assignYouthRegion(programId: number, region: string) {
  const [row] = await db
    .update(founderYouthProgramsTable)
    .set({ region })
    .where(eq(founderYouthProgramsTable.id, programId))
    .returning();
  if (!row) throw new Error(`Youth program ${programId} not found`);
  return row;
}

export async function setYouthCompliance(programId: number, complianceLevel: string) {
  const [row] = await db
    .update(founderYouthProgramsTable)
    .set({ complianceLevel })
    .where(eq(founderYouthProgramsTable.id, programId))
    .returning();
  if (!row) throw new Error(`Youth program ${programId} not found`);
  return row;
}
