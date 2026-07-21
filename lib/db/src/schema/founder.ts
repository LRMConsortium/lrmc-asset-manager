import {
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

// json arrays stored as text[] — Drizzle pg core doesn't expose array() in all versions,
// so we use a text column and (de)serialize in the engine layer where needed.
// For tags / linkedEngines we store as JSON text.

/* ── Founder Policy Engine ───────────────────────────────────────────────── */

export const founderPoliciesTable = pgTable("founder_policies", {
  id:          serial("id").primaryKey(),
  name:        text("name").notNull(),
  scope:       text("scope").notNull(),          // members | staff | treasury | documents | regions | system
  status:      text("status").notNull().default("draft"),  // draft | active | revoked
  content:     text("content").notNull(),         // markdown / plain text policy body
  enforcedAt:  timestamp("enforced_at", { withTimezone: true }),
  revokedAt:   timestamp("revoked_at",  { withTimezone: true }),
  createdBy:   integer("created_by").notNull(),   // userId (Founder)
  createdAt:   timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:   timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
                 .$onUpdate(() => new Date()),
});
export type FounderPolicy = typeof founderPoliciesTable.$inferSelect;

/* ── Founder R&D Engine ──────────────────────────────────────────────────── */

export const founderRdProjectsTable = pgTable("founder_rd_projects", {
  id:              serial("id").primaryKey(),
  title:           text("title").notNull(),
  description:     text("description").notNull(),
  status:          text("status").notNull().default("idea"),  // idea | prototype | pilot | production
  targetSubsystem: text("target_subsystem").notNull(),        // Marketplace | Property Registry | Treasury | etc.
  createdBy:       integer("created_by").notNull(),
  createdAt:       timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:       timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
                     .$onUpdate(() => new Date()),
});
export type FounderRdProject = typeof founderRdProjectsTable.$inferSelect;

/* ── Founder Region Engine ───────────────────────────────────────────────── */

/* ── Founder Youth Employment Engine ────────────────────────────────────── */

export const founderYouthProgramsTable = pgTable("founder_youth_programs", {
  id:              serial("id").primaryKey(),
  title:           text("title").notNull(),
  description:     text("description").notNull(),
  status:          text("status").notNull().default("draft"),       // draft | active | paused | retired
  region:          text("region").notNull().default("Global"),
  complianceLevel: text("compliance_level").notNull().default("standard"),
  createdBy:       integer("created_by").notNull(),
  createdAt:       timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:       timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
                     .$onUpdate(() => new Date()),
});
export type FounderYouthProgram = typeof founderYouthProgramsTable.$inferSelect;

/* ── Founder Property Registry Engine ───────────────────────────────────── */

export const founderPropertyRegistryTable = pgTable("founder_property_registry", {
  id:               serial("id").primaryKey(),
  ruleName:         text("rule_name").notNull(),
  ruleScope:        text("rule_scope").notNull(),                   // residential | commercial | land | construction | all
  status:           text("status").notNull().default("draft"),      // draft | active | deactivated
  enforcementLevel: text("enforcement_level").notNull().default("standard"), // advisory | standard | mandatory | absolute
  region:           text("region").notNull().default("Global"),
  createdBy:        integer("created_by").notNull(),
  createdAt:        timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:        timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
                      .$onUpdate(() => new Date()),
});
export type FounderPropertyRegistry = typeof founderPropertyRegistryTable.$inferSelect;

/* ── Founder Marketplace Engine ──────────────────────────────────────────── */

export const founderMarketplacePoliciesTable = pgTable("founder_marketplace_policies", {
  id:           serial("id").primaryKey(),
  policyName:   text("policy_name").notNull(),
  description:  text("description").notNull(),
  status:       text("status").notNull().default("draft"),          // draft | active | deactivated
  feeStructure: text("fee_structure").notNull().default("Standard: 2.5% platform fee"),
  region:       text("region").notNull().default("Global"),
  createdBy:    integer("created_by").notNull(),
  createdAt:    timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:    timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
                  .$onUpdate(() => new Date()),
});
export type FounderMarketplacePolicy = typeof founderMarketplacePoliciesTable.$inferSelect;

/* ── Founder Region Engine ───────────────────────────────────────────────── */

export const founderRegionsTable = pgTable("founder_regions", {
  id:                 serial("id").primaryKey(),
  name:               text("name").notNull(),              // "Gambia", "Sierra Leone", "EU", "US"
  code:               text("code").notNull().unique(),     // GM | SL | EU | US
  status:             text("status").notNull().default("planned"), // active | planned | deactivated
  treasuryLimitCents: integer("treasury_limit_cents").notNull().default(0),
  complianceLevel:    text("compliance_level").notNull().default("standard"), // minimal | standard | enhanced | strict
  dataResidency:      text("data_residency").notNull().default("shared"),     // shared | local | sovereign
  createdAt:          timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:          timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
                        .$onUpdate(() => new Date()),
});
export type FounderRegion = typeof founderRegionsTable.$inferSelect;

/* ── Compliance Engine ───────────────────────────────────────────────────── */

export const founderComplianceCases = pgTable("founder_compliance_cases", {
  id:              serial("id").primaryKey(),
  source:          text("source").notNull(),          // treasury | documents | marketplace | youth | property
  status:          text("status").notNull().default("open"), // open | investigating | resolved
  severity:        text("severity").notNull().default("medium"), // low | medium | high | critical
  summary:         text("summary").notNull(),
  resolutionNotes: text("resolution_notes"),
  linkedPolicyId:  integer("linked_policy_id"),
  createdBy:       integer("created_by").notNull(),
  createdAt:       timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:       timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
                     .$onUpdate(() => new Date()),
});
export type FounderComplianceCase = typeof founderComplianceCases.$inferSelect;

/* ── Institutional Comms Engine ─────────────────────────────────────────── */

export const founderBulletins = pgTable("founder_bulletins", {
  id:        serial("id").primaryKey(),
  title:     text("title").notNull(),
  body:      text("body").notNull(),
  audience:  text("audience").notNull().default("admin"), // admin | staff | members | all
  status:    text("status").notNull().default("live"),    // draft | live | retracted
  createdBy: integer("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
               .$onUpdate(() => new Date()),
});
export type FounderBulletin = typeof founderBulletins.$inferSelect;

/* ── Founder Archive Engine ─────────────────────────────────────────────── */

export const founderArchiveEntries = pgTable("founder_archive_entries", {
  id:            serial("id").primaryKey(),
  title:         text("title").notNull(),
  narrative:     text("narrative").notNull(),
  linkedEngines: text("linked_engines").notNull().default("[]"), // JSON text array
  tags:          text("tags").notNull().default("[]"),            // JSON text array
  createdBy:     integer("created_by").notNull(),
  createdAt:     timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
export type FounderArchiveEntry = typeof founderArchiveEntries.$inferSelect;

/* ── Global Expansion Engine ────────────────────────────────────────────── */

export const founderExpansionPlans = pgTable("founder_expansion_plans", {
  id:             serial("id").primaryKey(),
  region:         text("region").notNull(),
  phase:          text("phase").notNull().default("explore"), // explore | prepare | launch | scale
  notes:          text("notes"),
  targetDate:     timestamp("target_date", { withTimezone: true }),
  linkedRegionId: integer("linked_region_id"),
  createdBy:      integer("created_by").notNull(),
  createdAt:      timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt:      timestamp("updated_at", { withTimezone: true }).notNull().defaultNow()
                    .$onUpdate(() => new Date()),
});
export type FounderExpansionPlan = typeof founderExpansionPlans.$inferSelect;
