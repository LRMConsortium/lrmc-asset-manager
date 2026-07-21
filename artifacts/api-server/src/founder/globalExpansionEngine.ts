/**
 * Global Expansion Engine — cross-region rollout strategy.
 * Phases: explore → prepare → launch → scale.
 */
import { db } from "@workspace/db";
import { founderExpansionPlans } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

export const PHASES = ["explore", "prepare", "launch", "scale"] as const;
export type Phase = typeof PHASES[number];

export const CreatePlanSchema = z.object({
  region:       z.string().min(2),
  initialPhase: z.enum(PHASES).default("explore"),
  notes:        z.string().optional(),
  targetDate:   z.string().optional(), // ISO date string
});
export type CreatePlanInput = z.infer<typeof CreatePlanSchema>;

export const UpdatePlanSchema = z.object({
  planId:    z.number().int().positive(),
  phase:     z.enum(PHASES),
  reason:    z.string().min(3),
});

export const LinkRegionSchema = z.object({
  planId:   z.number().int().positive(),
  regionId: z.number().int().positive(),
});

export const PlanIdSchema = z.object({
  planId: z.number().int().positive(),
});

export async function listExpansionPlans() {
  return db
    .select()
    .from(founderExpansionPlans)
    .orderBy(desc(founderExpansionPlans.createdAt));
}

export async function createExpansionPlan(data: CreatePlanInput, createdBy: number) {
  const [row] = await db
    .insert(founderExpansionPlans)
    .values({
      region:      data.region,
      phase:       data.initialPhase,
      notes:       data.notes ?? null,
      targetDate:  data.targetDate ? new Date(data.targetDate) : null,
      createdBy,
    })
    .returning();
  return row;
}

export async function updateExpansionPlan(planId: number, phase: Phase, reason: string) {
  const [existing] = await db
    .select()
    .from(founderExpansionPlans)
    .where(eq(founderExpansionPlans.id, planId));
  if (!existing) throw new Error(`Expansion plan ${planId} not found`);

  const phaseBefore = existing.phase;
  const [row] = await db
    .update(founderExpansionPlans)
    .set({ phase, notes: reason, updatedAt: new Date() })
    .where(eq(founderExpansionPlans.id, planId))
    .returning();
  return { ...row, phaseBefore };
}

export async function linkRegionToPlan(planId: number, regionId: number) {
  const [row] = await db
    .update(founderExpansionPlans)
    .set({ linkedRegionId: regionId, updatedAt: new Date() })
    .where(eq(founderExpansionPlans.id, planId))
    .returning();
  if (!row) throw new Error(`Expansion plan ${planId} not found`);
  return row;
}
