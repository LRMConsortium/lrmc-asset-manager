/**
 * Founder Archive Engine — institutional memory: decisions, rationale, tagged artifacts.
 */
import { db } from "@workspace/db";
import { founderArchiveEntries } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

export const AddArchiveEntrySchema = z.object({
  title:          z.string().min(3),
  narrative:      z.string().min(10),
  linkedEngines:  z.array(z.string()).default([]),
  tags:           z.array(z.string()).default([]),
});
export type AddArchiveEntryInput = z.infer<typeof AddArchiveEntrySchema>;

export const TagEntrySchema = z.object({
  entryId: z.number().int().positive(),
  tags:    z.array(z.string()).min(1),
});

export const EntryIdSchema = z.object({
  id: z.number().int().positive(),
});

export async function listArchiveEntries() {
  return db
    .select()
    .from(founderArchiveEntries)
    .orderBy(desc(founderArchiveEntries.createdAt));
}

export async function addArchiveEntry(data: AddArchiveEntryInput, createdBy: number) {
  const [row] = await db
    .insert(founderArchiveEntries)
    .values({ ...data, createdBy })
    .returning();
  return row;
}

export async function getArchiveEntry(id: number) {
  const [row] = await db
    .select()
    .from(founderArchiveEntries)
    .where(eq(founderArchiveEntries.id, id));
  if (!row) throw new Error(`Archive entry ${id} not found`);
  return row;
}

export async function tagArchiveEntry(entryId: number, tags: string[]) {
  const existing = await getArchiveEntry(entryId);
  const merged = Array.from(new Set([...(existing.tags ?? []), ...tags]));
  const [row] = await db
    .update(founderArchiveEntries)
    .set({ tags: merged })
    .where(eq(founderArchiveEntries.id, entryId))
    .returning();
  return row;
}
