/**
 * R&D Engine — Founder-exclusive innovation and product incubation.
 * Formally births new engines before they become live modules.
 */
import { db } from "@workspace/db";
import { founderRdProjectsTable } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

const RD_STATUSES = ["idea", "prototype", "pilot", "production"] as const;

export const CreateRdProjectSchema = z.object({
  title:           z.string().min(3).max(200),
  description:     z.string().min(10),
  targetSubsystem: z.string().min(2).max(100),
  status:          z.enum(RD_STATUSES).default("idea"),
});

export const UpdateRdStatusSchema = z.object({
  projectId: z.coerce.number().int().positive(),
  status:    z.enum(RD_STATUSES),
});

/* Status ordering for roadmap sort */
const STATUS_ORDER: Record<string, number> = {
  idea: 0, prototype: 1, pilot: 2, production: 3,
};

export async function listRdProjects() {
  const rows = await db
    .select()
    .from(founderRdProjectsTable)
    .orderBy(desc(founderRdProjectsTable.updatedAt));
  return rows;
}

export async function getRdRoadmap() {
  const rows = await listRdProjects();
  // Group by status in pipeline order
  const grouped: Record<string, typeof rows> = {
    idea: [], prototype: [], pilot: [], production: [],
  };
  for (const p of rows) {
    const key = p.status in grouped ? p.status : "idea";
    grouped[key].push(p);
  }
  return { pipeline: grouped, total: rows.length };
}

export async function createRdProject(
  params: z.infer<typeof CreateRdProjectSchema>,
  founderId: number,
) {
  const [row] = await db
    .insert(founderRdProjectsTable)
    .values({
      title:           params.title,
      description:     params.description,
      targetSubsystem: params.targetSubsystem,
      status:          params.status ?? "idea",
      createdBy:       founderId,
    })
    .returning();
  return row;
}

export async function updateRdStatus(projectId: number, status: string) {
  const [row] = await db
    .update(founderRdProjectsTable)
    .set({ status })
    .where(eq(founderRdProjectsTable.id, projectId))
    .returning();
  if (!row) throw new Error(`R&D project ${projectId} not found`);
  return row;
}
