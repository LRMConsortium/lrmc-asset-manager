/**
 * Institutional Communications Engine — internal bulletins and directives.
 * Audience: admin | staff | members | all.
 */
import { db } from "@workspace/db";
import { founderBulletins } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import { z } from "zod";

export const PublishBulletinSchema = z.object({
  title:    z.string().min(3),
  body:     z.string().min(10),
  audience: z.enum(["admin", "staff", "members", "all"]).default("admin"),
});
export type PublishBulletinInput = z.infer<typeof PublishBulletinSchema>;

export const BulletinIdSchema = z.object({
  bulletinId: z.number().int().positive(),
});

/** Canonical channel overview — reflects which subsystems have active directives. */
export const CHANNELS = [
  { key: "hq",          label: "HQ Command",       description: "Founder-tier directives to HQ operators." },
  { key: "backoffice",  label: "Backoffice",        description: "Admin & staff operational notices." },
  { key: "members",     label: "Member Network",    description: "Member-facing institutional announcements." },
  { key: "public_proxy", label: "Public Proxy",     description: "Staged public-facing communications (pending approval)." },
];

export async function listBulletins() {
  return db.select().from(founderBulletins).orderBy(desc(founderBulletins.createdAt));
}

export async function publishBulletin(data: PublishBulletinInput, createdBy: number) {
  const [row] = await db
    .insert(founderBulletins)
    .values({ ...data, status: "live", createdBy })
    .returning();
  return row;
}

export async function retractBulletin(bulletinId: number) {
  const [row] = await db
    .update(founderBulletins)
    .set({ status: "retracted", updatedAt: new Date() })
    .where(eq(founderBulletins.id, bulletinId))
    .returning();
  if (!row) throw new Error(`Bulletin ${bulletinId} not found`);
  return row;
}

export async function listChannels() {
  // Enrich static channel list with live-bulletin count per audience
  const bulletins = await listBulletins();
  const liveBulletins = bulletins.filter(b => b.status === "live");
  return CHANNELS.map(ch => ({
    ...ch,
    activeDirectives: liveBulletins.filter(b => b.audience === ch.key || b.audience === "all").length,
  }));
}
