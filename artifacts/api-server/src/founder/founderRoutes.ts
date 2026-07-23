/**
 * Founder Engine Routes
 *
 * All routes require requireFounder.
 * Every action is audit-logged with: userId, role, ip, timestamp, action, target, before/after, severity.
 *
 * Engines:
 *   /founder/policy/*       — Policy Engine
 *   /founder/rd/*           — R&D Engine
 *   /founder/regions/*      — Region Expansion Engine
 *   /founder/youth/*        — Youth Employment Engine
 *   /founder/property/*     — Property Registry Engine
 *   /founder/marketplace/*  — Marketplace Engine
 *   /founder/compliance/*   — Compliance Engine
 *   /founder/comms/*        — Institutional Communications Engine
 *   /founder/analytics/*    — Sovereign Analytics Engine
 *   /founder/archive/*      — Founder Archive Engine
 *   /founder/expansion/*    — Global Expansion Engine
 */
import { Router, type Request } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import { eq, desc, or, and, isNull, sql } from "drizzle-orm";
import { db, usersTable, internalMessagesTable, authTokensTable } from "@workspace/db";
import { requireFounder } from "../middlewares/auth";
import { logger } from "../lib/logger";
import {
  listPolicies,
  createPolicy,
  enforcePolicy,
  revokePolicy,
  CreatePolicySchema,
  PolicyIdSchema,
} from "./policyEngine";
import {
  listRdProjects,
  getRdRoadmap,
  createRdProject,
  updateRdStatus,
  CreateRdProjectSchema,
  UpdateRdStatusSchema,
} from "./rdEngine";
import {
  listRegions,
  addRegion,
  configRegion,
  deactivateRegion,
  activateRegion,
  AddRegionSchema,
  ConfigRegionSchema,
  RegionIdSchema,
} from "./regionEngine";
import {
  listYouthPrograms,
  createYouthProgram,
  updateYouthStatus,
  assignYouthRegion,
  setYouthCompliance,
  CreateYouthProgramSchema,
  UpdateYouthStatusSchema,
  AssignYouthRegionSchema,
  SetYouthComplianceSchema,
} from "./youthEngine";
import {
  listRegistryRules,
  createRegistryRule,
  updateRegistryRule,
  activateRegistryRule,
  deactivateRegistryRule,
  CreateRegistryRuleSchema,
  UpdateRegistryRuleSchema,
  RuleIdSchema,
} from "./propertyEngine";
import {
  listMarketplacePolicies,
  createMarketplacePolicy,
  updateMarketplacePolicy,
  activateMarketplacePolicy,
  deactivateMarketplacePolicy,
  CreateMarketplacePolicySchema,
  UpdateMarketplacePolicySchema,
  PolicyIdSchema as MktPolicyIdSchema,
} from "./marketplaceEngine";
import {
  listComplianceCases,
  openComplianceCase,
  resolveComplianceCase,
  linkCaseToPolicy,
  OpenCaseSchema,
  ResolveCaseSchema,
  PolicyLinkSchema,
} from "./complianceEngine";
import {
  listBulletins,
  publishBulletin,
  retractBulletin,
  listChannels,
  PublishBulletinSchema,
  BulletinIdSchema,
} from "./commsEngine";
import {
  getAnalyticsOverview,
  getAnalyticsTrends,
  getRegionMetrics,
  getAnalyticsAlerts,
} from "./analyticsEngine";
import {
  listArchiveEntries,
  addArchiveEntry,
  getArchiveEntry,
  tagArchiveEntry,
  AddArchiveEntrySchema,
  TagEntrySchema,
  EntryIdSchema,
} from "./archiveEngine";
import {
  listExpansionPlans,
  createExpansionPlan,
  updateExpansionPlan,
  linkRegionToPlan,
  CreatePlanSchema,
  UpdatePlanSchema,
  LinkRegionSchema,
  PlanIdSchema,
} from "./globalExpansionEngine";

/* ── Audit helper ─────────────────────────────────────────────────────────── */

function audit(
  req: Request,
  action: string,
  detail?: Record<string, unknown>,
) {
  logger.info(
    {
      userId:    req.session.userId,
      role:      req.session.role,
      ip:        req.ip,
      timestamp: new Date().toISOString(),
      action:    `founder.${action}`,
      severity:  detail?.severity ?? "info",
      ...detail,
    },
    `Founder Engine: ${action}`,
  );
}

/* ── Mount ────────────────────────────────────────────────────────────────── */

export function mountFounderEngineRoutes(router: Router): void {

  /* ══════════════════════════════════════════════════════
     POLICY ENGINE
  ══════════════════════════════════════════════════════ */

  /** GET /founder/policy — list all policies */
  router.get("/founder/policy", requireFounder, async (req, res) => {
    try {
      const policies = await listPolicies();
      audit(req, "policy.list");
      res.json({ policies });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  /** POST /founder/policy/create — create new policy */
  router.post("/founder/policy/create", requireFounder, async (req, res) => {
    const parsed = CreatePolicySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    }
    try {
      const policy = await createPolicy(parsed.data, req.session.userId!);
      audit(req, "policy.create", {
        policyId: policy.id,
        name:     policy.name,
        scope:    policy.scope,
        severity: "medium",
      });
      res.status(201).json({ policy });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  /** POST /founder/policy/enforce — push policy to subsystems */
  router.post("/founder/policy/enforce", requireFounder, async (req, res) => {
    const parsed = PolicyIdSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    }
    try {
      const policy = await enforcePolicy(parsed.data.policyId);
      audit(req, "policy.enforce", {
        policyId: policy.id,
        name:     policy.name,
        scope:    policy.scope,
        severity: "high",
      });
      res.json({ policy, message: "Policy enforced and cascaded to all subsystems." });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  /** POST /founder/policy/revoke — revoke a policy */
  router.post("/founder/policy/revoke", requireFounder, async (req, res) => {
    const parsed = PolicyIdSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    }
    try {
      const policy = await revokePolicy(parsed.data.policyId);
      audit(req, "policy.revoke", {
        policyId: policy.id,
        name:     policy.name,
        scope:    policy.scope,
        severity: "high",
      });
      res.json({ policy, message: "Policy revoked." });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  /* ══════════════════════════════════════════════════════
     R&D ENGINE
  ══════════════════════════════════════════════════════ */

  /** GET /founder/rd/projects — list R&D projects */
  router.get("/founder/rd/projects", requireFounder, async (req, res) => {
    try {
      const projects = await listRdProjects();
      audit(req, "rd.projects.list");
      res.json({ projects });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  /** GET /founder/rd/roadmap — high-level pipeline roadmap */
  router.get("/founder/rd/roadmap", requireFounder, async (req, res) => {
    try {
      const roadmap = await getRdRoadmap();
      audit(req, "rd.roadmap.view");
      res.json(roadmap);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  /** POST /founder/rd/projects/create — birth a new engine/project */
  router.post("/founder/rd/projects/create", requireFounder, async (req, res) => {
    const parsed = CreateRdProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    }
    try {
      const project = await createRdProject(parsed.data, req.session.userId!);
      audit(req, "rd.project.create", {
        projectId:       project.id,
        title:           project.title,
        targetSubsystem: project.targetSubsystem,
        status:          project.status,
        severity:        "medium",
      });
      res.status(201).json({ project });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  /** POST /founder/rd/projects/status — advance or change project stage */
  router.post("/founder/rd/projects/status", requireFounder, async (req, res) => {
    const parsed = UpdateRdStatusSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    }
    try {
      const project = await updateRdStatus(parsed.data.projectId, parsed.data.status);
      audit(req, "rd.project.status", {
        projectId: project.id,
        title:     project.title,
        status:    project.status,
        severity:  "medium",
      });
      res.json({ project, message: `Project status updated to ${project.status}.` });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  /* ══════════════════════════════════════════════════════
     REGION EXPANSION ENGINE
  ══════════════════════════════════════════════════════ */

  /** GET /founder/regions — list all regions */
  router.get("/founder/regions", requireFounder, async (req, res) => {
    try {
      const regions = await listRegions();
      audit(req, "regions.list");
      res.json({ regions });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  /** POST /founder/regions/add — register a new region */
  router.post("/founder/regions/add", requireFounder, async (req, res) => {
    const parsed = AddRegionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    }
    try {
      const region = await addRegion(parsed.data);
      audit(req, "regions.add", {
        regionId:   region.id,
        code:       region.code,
        name:       region.name,
        severity:   "high",
      });
      res.status(201).json({ region });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  /** POST /founder/regions/config — update regional settings */
  router.post("/founder/regions/config", requireFounder, async (req, res) => {
    const parsed = ConfigRegionSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    }
    const { regionId, ...updates } = parsed.data;
    try {
      // Fetch current state for before/after log
      const current = (await listRegions()).find(r => r.id === regionId) ?? {};
      const { after, before } = await configRegion(regionId, updates, current as Record<string, unknown>);
      audit(req, "regions.config", {
        regionId,
        settingsBefore: before,
        settingsAfter:  after,
        severity:       "high",
      });
      res.json({ region: after, message: "Region settings updated." });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  /** POST /founder/regions/deactivate — suspend a region */
  router.post("/founder/regions/deactivate", requireFounder, async (req, res) => {
    const parsed = RegionIdSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    }
    try {
      const region = await deactivateRegion(parsed.data.regionId);
      audit(req, "regions.deactivate", {
        regionId: region.id,
        code:     region.code,
        name:     region.name,
        severity: "critical",
      });
      res.json({ region, message: `Region ${region.name} deactivated.` });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  /** POST /founder/regions/activate — reactivate a planned/deactivated region */
  router.post("/founder/regions/activate", requireFounder, async (req, res) => {
    const parsed = RegionIdSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    }
    try {
      const region = await activateRegion(parsed.data.regionId);
      audit(req, "regions.activate", {
        regionId: region.id,
        code:     region.code,
        name:     region.name,
        severity: "high",
      });
      res.json({ region, message: `Region ${region.name} is now active.` });
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  /* ══════════════════════════════════════════════════════
     YOUTH EMPLOYMENT ENGINE
  ══════════════════════════════════════════════════════ */

  router.get("/founder/youth/programs", requireFounder, async (req, res) => {
    try {
      const programs = await listYouthPrograms();
      audit(req, "youth.programs.list");
      res.json({ programs });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/youth/programs/create", requireFounder, async (req, res) => {
    const parsed = CreateYouthProgramSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const program = await createYouthProgram(parsed.data, req.session.userId!);
      audit(req, "youth.program.create", { programId: program.id, title: program.title, region: program.region, severity: "medium" });
      res.status(201).json({ program });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/youth/programs/status", requireFounder, async (req, res) => {
    const parsed = UpdateYouthStatusSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const program = await updateYouthStatus(parsed.data.programId, parsed.data.status);
      audit(req, "youth.program.status", { programId: program.id, status: program.status, severity: "medium" });
      res.json({ program, message: `Program status set to ${program.status}.` });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/youth/programs/region", requireFounder, async (req, res) => {
    const parsed = AssignYouthRegionSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const program = await assignYouthRegion(parsed.data.programId, parsed.data.region);
      audit(req, "youth.program.region", { programId: program.id, region: program.region, severity: "medium" });
      res.json({ program, message: `Program assigned to region: ${program.region}.` });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/youth/programs/compliance", requireFounder, async (req, res) => {
    const parsed = SetYouthComplianceSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const program = await setYouthCompliance(parsed.data.programId, parsed.data.complianceLevel);
      audit(req, "youth.program.compliance", { programId: program.id, complianceLevel: program.complianceLevel, severity: "medium" });
      res.json({ program, message: `Compliance level set to ${program.complianceLevel}.` });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  /* ══════════════════════════════════════════════════════
     PROPERTY REGISTRY ENGINE
  ══════════════════════════════════════════════════════ */

  router.get("/founder/property/rules", requireFounder, async (req, res) => {
    try {
      const rules = await listRegistryRules();
      audit(req, "property.rules.list");
      res.json({ rules });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/property/rules/create", requireFounder, async (req, res) => {
    const parsed = CreateRegistryRuleSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const rule = await createRegistryRule(parsed.data, req.session.userId!);
      audit(req, "property.rule.create", { ruleId: rule.id, ruleName: rule.ruleName, ruleScope: rule.ruleScope, severity: "medium" });
      res.status(201).json({ rule });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/property/rules/update", requireFounder, async (req, res) => {
    const parsed = UpdateRegistryRuleSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    const { ruleId, ...updates } = parsed.data;
    try {
      const rule = await updateRegistryRule(ruleId, updates);
      audit(req, "property.rule.update", { ruleId: rule.id, severity: "medium" });
      res.json({ rule });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/property/rules/activate", requireFounder, async (req, res) => {
    const parsed = RuleIdSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const rule = await activateRegistryRule(parsed.data.ruleId);
      audit(req, "property.rule.activate", { ruleId: rule.id, ruleName: rule.ruleName, severity: "high" });
      res.json({ rule, message: "Registry rule activated." });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/property/rules/deactivate", requireFounder, async (req, res) => {
    const parsed = RuleIdSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const rule = await deactivateRegistryRule(parsed.data.ruleId);
      audit(req, "property.rule.deactivate", { ruleId: rule.id, ruleName: rule.ruleName, severity: "high" });
      res.json({ rule, message: "Registry rule deactivated." });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  /* ══════════════════════════════════════════════════════
     MARKETPLACE ENGINE
  ══════════════════════════════════════════════════════ */

  router.get("/founder/marketplace/policies", requireFounder, async (req, res) => {
    try {
      const policies = await listMarketplacePolicies();
      audit(req, "marketplace.policies.list");
      res.json({ policies });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/marketplace/policies/create", requireFounder, async (req, res) => {
    const parsed = CreateMarketplacePolicySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const policy = await createMarketplacePolicy(parsed.data, req.session.userId!);
      audit(req, "marketplace.policy.create", { policyId: policy.id, policyName: policy.policyName, severity: "medium" });
      res.status(201).json({ policy });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/marketplace/policies/update", requireFounder, async (req, res) => {
    const parsed = UpdateMarketplacePolicySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    const { policyId, ...updates } = parsed.data;
    try {
      const policy = await updateMarketplacePolicy(policyId, updates);
      audit(req, "marketplace.policy.update", { policyId: policy.id, severity: "medium" });
      res.json({ policy });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/marketplace/policies/activate", requireFounder, async (req, res) => {
    const parsed = MktPolicyIdSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const policy = await activateMarketplacePolicy(parsed.data.policyId);
      audit(req, "marketplace.policy.activate", { policyId: policy.id, policyName: policy.policyName, severity: "high" });
      res.json({ policy, message: "Marketplace policy activated." });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/marketplace/policies/deactivate", requireFounder, async (req, res) => {
    const parsed = MktPolicyIdSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const policy = await deactivateMarketplacePolicy(parsed.data.policyId);
      audit(req, "marketplace.policy.deactivate", { policyId: policy.id, policyName: policy.policyName, severity: "high" });
      res.json({ policy, message: "Marketplace policy deactivated." });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  /* ══════════════════════════════════════════════════════
     COMPLIANCE ENGINE
  ══════════════════════════════════════════════════════ */

  router.get("/founder/compliance/cases", requireFounder, async (req, res) => {
    try {
      const cases = await listComplianceCases();
      audit(req, "compliance.cases.list");
      res.json({ cases });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/compliance/open", requireFounder, async (req, res) => {
    const parsed = OpenCaseSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const c = await openComplianceCase(parsed.data, req.session.userId!);
      audit(req, "compliance.case.open", { caseId: c.id, source: c.source, severity: c.severity });
      res.status(201).json({ case: c });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/compliance/resolve", requireFounder, async (req, res) => {
    const parsed = ResolveCaseSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const c = await resolveComplianceCase(parsed.data);
      audit(req, "compliance.case.resolve", { caseId: c.id, severity: parsed.data.severity ?? c.severity });
      res.json({ case: c, message: "Compliance case resolved." });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/compliance/policy-link", requireFounder, async (req, res) => {
    const parsed = PolicyLinkSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const c = await linkCaseToPolicy(parsed.data.caseId, parsed.data.policyId);
      audit(req, "compliance.case.policy-link", { caseId: c.id, linkedPolicyId: parsed.data.policyId });
      res.json({ case: c });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  /* ══════════════════════════════════════════════════════
     INSTITUTIONAL COMMUNICATIONS ENGINE
  ══════════════════════════════════════════════════════ */

  router.get("/founder/comms/bulletins", requireFounder, async (req, res) => {
    try {
      const bulletins = await listBulletins();
      audit(req, "comms.bulletins.list");
      res.json({ bulletins });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/comms/publish", requireFounder, async (req, res) => {
    const parsed = PublishBulletinSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const bulletin = await publishBulletin(parsed.data, req.session.userId!);
      audit(req, "comms.bulletin.publish", { bulletinId: bulletin.id, audience: bulletin.audience, severity: "medium" });
      res.status(201).json({ bulletin });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/comms/retract", requireFounder, async (req, res) => {
    const parsed = BulletinIdSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const bulletin = await retractBulletin(parsed.data.bulletinId);
      audit(req, "comms.bulletin.retract", { bulletinId: bulletin.id, audience: bulletin.audience, severity: "high" });
      res.json({ bulletin, message: "Bulletin retracted." });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.get("/founder/comms/channels", requireFounder, async (req, res) => {
    try {
      const channels = await listChannels();
      audit(req, "comms.channels.list");
      res.json({ channels });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  /* ══════════════════════════════════════════════════════
     SOVEREIGN ANALYTICS ENGINE
  ══════════════════════════════════════════════════════ */

  router.get("/founder/analytics/overview", requireFounder, async (req, res) => {
    try {
      const overview = await getAnalyticsOverview();
      audit(req, "analytics.overview");
      res.json({ overview });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.get("/founder/analytics/trends", requireFounder, async (req, res) => {
    try {
      const trends = await getAnalyticsTrends();
      audit(req, "analytics.trends");
      res.json({ trends });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.get("/founder/analytics/regions", requireFounder, async (req, res) => {
    try {
      const regions = await getRegionMetrics();
      audit(req, "analytics.regions");
      res.json({ regions });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.get("/founder/analytics/alerts", requireFounder, async (req, res) => {
    try {
      const alerts = await getAnalyticsAlerts();
      audit(req, "analytics.alerts");
      res.json({ alerts });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  /* ══════════════════════════════════════════════════════
     FOUNDER ARCHIVE ENGINE
  ══════════════════════════════════════════════════════ */

  router.get("/founder/archive/entries", requireFounder, async (req, res) => {
    try {
      const entries = await listArchiveEntries();
      audit(req, "archive.entries.list");
      res.json({ entries });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/archive/add", requireFounder, async (req, res) => {
    const parsed = AddArchiveEntrySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const entry = await addArchiveEntry(parsed.data, req.session.userId!);
      audit(req, "archive.entry.add", { entryId: entry.id, title: entry.title, severity: "low" });
      res.status(201).json({ entry });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.get("/founder/archive/:id", requireFounder, async (req, res) => {
    const id = parseInt(req.params.id);
    if (isNaN(id)) return res.status(400).json({ error: "Invalid id" });
    try {
      const entry = await getArchiveEntry(id);
      audit(req, "archive.entry.view", { entryId: id });
      res.json({ entry });
    } catch (e: any) { res.status(404).json({ error: e.message }); }
  });

  router.post("/founder/archive/tag", requireFounder, async (req, res) => {
    const parsed = TagEntrySchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const entry = await tagArchiveEntry(parsed.data.entryId, parsed.data.tags);
      audit(req, "archive.entry.tag", { entryId: entry.id, tags: parsed.data.tags });
      res.json({ entry });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  /* ══════════════════════════════════════════════════════
     GLOBAL EXPANSION ENGINE
  ══════════════════════════════════════════════════════ */

  router.get("/founder/expansion/plan", requireFounder, async (req, res) => {
    try {
      const plans = await listExpansionPlans();
      audit(req, "expansion.plans.list");
      res.json({ plans });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/expansion/create", requireFounder, async (req, res) => {
    const parsed = CreatePlanSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const plan = await createExpansionPlan(parsed.data, req.session.userId!);
      audit(req, "expansion.plan.create", { planId: plan.id, region: plan.region, phase: plan.phase, severity: "medium" });
      res.status(201).json({ plan });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/expansion/update", requireFounder, async (req, res) => {
    const parsed = UpdatePlanSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const result = await updateExpansionPlan(parsed.data.planId, parsed.data.phase, parsed.data.reason);
      audit(req, "expansion.plan.update", {
        planId: result.id, region: result.region,
        phaseBefore: result.phaseBefore, phase: result.phase, severity: "medium",
      });
      res.json({ plan: result, message: `Plan moved to phase: ${result.phase}.` });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  router.post("/founder/expansion/link-region", requireFounder, async (req, res) => {
    const parsed = LinkRegionSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues });
    try {
      const plan = await linkRegionToPlan(parsed.data.planId, parsed.data.regionId);
      audit(req, "expansion.plan.link-region", { planId: plan.id, linkedRegionId: plan.linkedRegionId, severity: "low" });
      res.json({ plan, message: "Region linked to expansion plan." });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  /* ── Founder Profile ────────────────────────────────────────────────────── */

  // GET  /api/founder/profile — own user record
  router.get("/founder/profile", requireFounder, async (req, res) => {
    try {
      const [user] = await db.select({
        id: usersTable.id, email: usersTable.email,
        fullName: usersTable.fullName, phone: usersTable.phone,
        role: usersTable.role, createdAt: usersTable.createdAt,
      }).from(usersTable).where(eq(usersTable.id, req.session.userId!));
      if (!user) { res.status(404).json({ error: "User not found" }); return; }
      res.json({ user });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  // PUT  /api/founder/profile — update name & phone
  const UpdateProfileSchema = z.object({
    fullName: z.string().min(2).max(120).optional(),
    phone:    z.string().min(4).max(40).optional(),
  });
  router.put("/founder/profile", requireFounder, async (req, res) => {
    const parsed = UpdateProfileSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues }); return; }
    try {
      const { fullName, phone } = parsed.data;
      const updates: Record<string, unknown> = {};
      if (fullName) updates.fullName = fullName;
      if (phone)    updates.phone    = phone;
      if (!Object.keys(updates).length) { res.json({ message: "No changes" }); return; }
      await db.update(usersTable).set(updates).where(eq(usersTable.id, req.session.userId!));
      audit(req, "profile.update", { fields: Object.keys(updates), severity: "low" });
      res.json({ message: "Profile updated." });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  // POST /api/founder/profile/change-password
  const ChangePasswordSchema = z.object({
    currentPassword: z.string().min(1),
    newPassword:     z.string().min(8),
  });
  router.post("/founder/profile/change-password", requireFounder, async (req, res) => {
    const parsed = ChangePasswordSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues }); return; }
    try {
      const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.session.userId!));
      if (!user) { res.status(404).json({ error: "User not found" }); return; }
      const ok = await bcrypt.compare(parsed.data.currentPassword, user.passwordHash);
      if (!ok) { res.status(401).json({ error: "Current password is incorrect." }); return; }
      const hash = await bcrypt.hash(parsed.data.newPassword, 12);
      const [updated] = await db.update(usersTable)
        .set({ passwordHash: hash, sessionVersion: sql`${usersTable.sessionVersion} + 1` })
        .where(eq(usersTable.id, user.id))
        .returning({ sessionVersion: usersTable.sessionVersion });
      // Keep the current session alive by syncing the new sessionVersion into it
      req.session.sessionVersion = updated.sessionVersion;
      audit(req, "profile.change-password", { severity: "high" });
      res.json({ message: "Password changed successfully." });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  /* ── Founder Messaging ──────────────────────────────────────────────────── */

  // GET  /api/founder/messages — all threads involving the founder
  router.get("/founder/messages", requireFounder, async (req, res) => {
    try {
      const uid = req.session.userId!;
      // Get thread roots (messages where thread_id = id) involving founder
      const rows = await db.execute(sql`
        SELECT m.id, m.subject, m.body, m.created_at, m.read_at,
               m.sender_id, m.recipient_id,
               COALESCE(m.thread_id, m.id) AS thread_id,
               su.full_name AS sender_name, su.role AS sender_role,
               ru.full_name AS recipient_name, ru.role AS recipient_role,
               (SELECT COUNT(*) FROM internal_messages r WHERE COALESCE(r.thread_id, r.id) = COALESCE(m.thread_id, m.id)) AS reply_count
        FROM internal_messages m
        JOIN users su ON su.id = m.sender_id
        JOIN users ru ON ru.id = m.recipient_id
        WHERE (m.sender_id = ${uid} OR m.recipient_id = ${uid})
          AND (COALESCE(m.thread_id, m.id) = m.id)
        ORDER BY m.created_at DESC
        LIMIT 100
      `);
      res.json({ threads: rows.rows });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  // GET  /api/founder/messages/:id — full thread messages
  router.get("/founder/messages/:id", requireFounder, async (req, res) => {
    const threadId = parseInt(req.params.id);
    if (isNaN(threadId)) { res.status(400).json({ error: "Invalid thread ID" }); return; }
    try {
      const uid = req.session.userId!;
      const rows = await db.execute(sql`
        SELECT m.id, m.subject, m.body, m.created_at, m.read_at,
               m.sender_id, m.recipient_id,
               su.full_name AS sender_name, su.role AS sender_role,
               ru.full_name AS recipient_name, ru.role AS recipient_role
        FROM internal_messages m
        JOIN users su ON su.id = m.sender_id
        JOIN users ru ON ru.id = m.recipient_id
        WHERE COALESCE(m.thread_id, m.id) = ${threadId}
          AND (m.sender_id = ${uid} OR m.recipient_id = ${uid})
        ORDER BY m.created_at ASC
      `);
      // mark unread messages in this thread as read
      await db.execute(sql`
        UPDATE internal_messages
        SET read_at = NOW()
        WHERE COALESCE(thread_id, id) = ${threadId}
          AND recipient_id = ${uid}
          AND read_at IS NULL
      `);
      res.json({ messages: rows.rows });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  // POST /api/founder/messages — send a new message
  const SendMessageSchema = z.object({
    recipientId: z.number().int().positive(),
    subject:     z.string().min(1).max(200),
    body:        z.string().min(1),
  });
  router.post("/founder/messages", requireFounder, async (req, res) => {
    const parsed = SendMessageSchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: "Invalid payload", issues: parsed.error.issues }); return; }
    try {
      const uid = req.session.userId!;
      const result = await db.execute(sql`
        INSERT INTO internal_messages (sender_id, recipient_id, subject, body, created_at)
        VALUES (${uid}, ${parsed.data.recipientId}, ${parsed.data.subject}, ${parsed.data.body}, NOW())
        RETURNING id
      `);
      const msgId = (result.rows[0] as any).id;
      // set thread_id = self
      await db.execute(sql`UPDATE internal_messages SET thread_id = ${msgId} WHERE id = ${msgId}`);
      audit(req, "message.send", { recipientId: parsed.data.recipientId, subject: parsed.data.subject, severity: "low" });
      res.status(201).json({ message: "Message sent.", messageId: msgId });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  // POST /api/founder/messages/:id/reply — reply to a thread
  const ReplySchema = z.object({ body: z.string().min(1) });
  router.post("/founder/messages/:id/reply", requireFounder, async (req, res) => {
    const threadId = parseInt(req.params.id);
    if (isNaN(threadId)) { res.status(400).json({ error: "Invalid thread ID" }); return; }
    const parsed = ReplySchema.safeParse(req.body);
    if (!parsed.success) { res.status(400).json({ error: "Invalid payload" }); return; }
    try {
      const uid = req.session.userId!;
      // find the thread root to get subject and the other participant
      const root = await db.execute(sql`
        SELECT subject, sender_id, recipient_id FROM internal_messages WHERE id = ${threadId}
      `);
      if (!root.rows.length) { res.status(404).json({ error: "Thread not found" }); return; }
      const { subject, sender_id, recipient_id } = root.rows[0] as any;
      const recipientId = sender_id === uid ? recipient_id : sender_id;
      await db.execute(sql`
        INSERT INTO internal_messages (sender_id, recipient_id, subject, body, thread_id, created_at)
        VALUES (${uid}, ${recipientId}, ${"Re: " + subject}, ${parsed.data.body}, ${threadId}, NOW())
      `);
      audit(req, "message.reply", { threadId, severity: "low" });
      res.status(201).json({ message: "Reply sent." });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  /* ── Founder Activity Log ───────────────────────────────────────────────── */

  // GET  /api/founder/activity — recent founder actions
  router.get("/founder/activity", requireFounder, async (req, res) => {
    try {
      const uid = req.session.userId!;
      // Recent policies
      const policies = await db.execute(sql`
        SELECT 'policy' AS type, name AS label, status, created_at FROM founder_policies
        WHERE created_by = ${uid} ORDER BY created_at DESC LIMIT 10
      `);
      // Recent bulletins
      const bulletins = await db.execute(sql`
        SELECT 'bulletin' AS type, title AS label, status, created_at FROM founder_bulletins
        WHERE created_by = ${uid} ORDER BY created_at DESC LIMIT 10
      `);
      // Recent messages sent
      const messages = await db.execute(sql`
        SELECT 'message' AS type, subject AS label, 'sent' AS status, created_at
        FROM internal_messages WHERE sender_id = ${uid} ORDER BY created_at DESC LIMIT 10
      `);
      // Merge and sort
      const all = [
        ...policies.rows, ...bulletins.rows, ...messages.rows,
      ].sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
       .slice(0, 30);
      res.json({ activity: all });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  /* ── Staff List (for message recipient picker) ─────────────────────────── */

  // GET  /api/founder/staff-list
  router.get("/founder/staff-list", requireFounder, async (req, res) => {
    try {
      const staff = await db.select({
        id: usersTable.id, fullName: usersTable.fullName,
        email: usersTable.email, role: usersTable.role,
      }).from(usersTable)
        .where(sql`${usersTable.role} IN ('admin', 'executive', 'hq', 'staff')`);
      res.json({ staff });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  /* ── Test Data Cleanup ──────────────────────────────────────────────────── */
  // These two endpoints let the Founder wipe all test/dummy data before
  // the first real client onboards.  Staff accounts are always preserved.

  const PRESERVED_EMAILS = [
    "founder@africalrmc.com",
    "admin@africalrmc.com",
    "hq@africalrmc.com",
  ];

  // Inline literal for SQL — these are fixed system constants, not user input.
  const PRESERVED_LIST = `'founder@africalrmc.com','admin@africalrmc.com','hq@africalrmc.com'`;

  // GET /api/founder/cleanup/preview — dry run: what would be deleted?
  router.get("/founder/cleanup/preview", requireFounder, async (req, res) => {
    try {
      const rows = await db.execute(sql.raw(`
        SELECT
          (SELECT COUNT(*) FROM users
           WHERE email NOT IN (${PRESERVED_LIST}))             AS test_users,
          (SELECT COUNT(*) FROM memberships m
           WHERE m.user_id NOT IN (
             SELECT id FROM users WHERE email IN (${PRESERVED_LIST})
           ))                                                   AS test_memberships,
          (SELECT COUNT(*) FROM auth_tokens s
           WHERE s.user_id NOT IN (
             SELECT id FROM users WHERE email IN (${PRESERVED_LIST})
           ))                                                   AS test_sessions,
          (SELECT COUNT(*) FROM treasury_transactions)          AS treasury_transactions,
          (SELECT COUNT(*) FROM risk_events)                    AS risk_events,
          (SELECT COUNT(*) FROM internal_messages)              AS internal_messages,
          (SELECT COUNT(*) FROM users
           WHERE email IN (${PRESERVED_LIST}))                  AS preserved_staff
      `));
      res.json({ preview: rows[0] ?? rows, preservedEmails: PRESERVED_EMAILS });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });

  // POST /api/founder/cleanup/execute — perform the wipe
  router.post("/founder/cleanup/execute", requireFounder, async (req, res) => {
    try {
      // Step 1: collect non-staff user IDs
      const nonStaffResult = await db.execute(sql.raw(`
        SELECT id FROM users WHERE email NOT IN (${PRESERVED_LIST})
      `));
      const nonStaffIds = (nonStaffResult.rows as any[]).map((r: any) => r.id);
      const deletedCount = nonStaffIds.length;

      if (nonStaffIds.length > 0) {
        const idList = nonStaffIds.join(",");

        // Step 2: delete all FK-dependent rows for non-staff users (order matters)
        await db.execute(sql.raw(`DELETE FROM auth_tokens              WHERE user_id        IN (${idList})`));
        await db.execute(sql.raw(`DELETE FROM user_roles               WHERE user_id        IN (${idList})`));
        await db.execute(sql.raw(`DELETE FROM rbac_audit_log           WHERE actor_user_id  IN (${idList}) OR target_user_id IN (${idList})`));
        await db.execute(sql.raw(`DELETE FROM memberships              WHERE user_id        IN (${idList})`));
        await db.execute(sql.raw(`DELETE FROM internal_tickets         WHERE created_by_id  IN (${idList})`));
        await db.execute(sql.raw(`DELETE FROM internal_messages        WHERE sender_id      IN (${idList}) OR recipient_id IN (${idList})`));
        await db.execute(sql.raw(`DELETE FROM assets                   WHERE owner_id       IN (${idList})`));
        // digital_product_purchases refs both buyer (user) and product — delete purchases first
        await db.execute(sql.raw(`DELETE FROM digital_product_purchases WHERE buyer_id      IN (${idList})`));
        await db.execute(sql.raw(`DELETE FROM digital_products         WHERE seller_id      IN (${idList})`));
        await db.execute(sql.raw(`DELETE FROM ads                      WHERE advertiser_id  IN (${idList})`));
        await db.execute(sql.raw(`DELETE FROM marketplace_listings     WHERE seller_id      IN (${idList})`));
        // rides refs both rider (user) and driver — delete rides before drivers
        await db.execute(sql.raw(`DELETE FROM rides                    WHERE rider_id       IN (${idList})`));
        await db.execute(sql.raw(`DELETE FROM drivers                  WHERE user_id        IN (${idList})`));
        // construction_projects refs contractors — delete projects before contractors
        await db.execute(sql.raw(`DELETE FROM construction_projects    WHERE contractor_id  IN (SELECT id FROM construction_contractors WHERE user_id IN (${idList}))`));
        await db.execute(sql.raw(`DELETE FROM construction_contractors WHERE user_id        IN (${idList})`));
        // land_transactions refs land_listings — delete transactions before listings
        await db.execute(sql.raw(`DELETE FROM land_transactions        WHERE buyer_id       IN (${idList})`));
        await db.execute(sql.raw(`DELETE FROM land_listings            WHERE seller_id      IN (${idList})`));
        await db.execute(sql.raw(`DELETE FROM property_listings        WHERE owner_id       IN (${idList})`));
        await db.execute(sql.raw(`DELETE FROM youth_employment_records WHERE user_id        IN (${idList})`));

        // Step 3: delete the non-staff users themselves
        await db.execute(sql.raw(`DELETE FROM users WHERE id IN (${idList})`));
      }

      // Step 4: clear all operational/financial test records
      await db.execute(sql`DELETE FROM treasury_transactions`);
      await db.execute(sql`DELETE FROM risk_events`);
      await db.execute(sql`DELETE FROM liquidity_snapshots`);

      res.json({
        success: true,
        deletedUsers: deletedCount,
        message: "Test data cleared. Staff accounts and RBAC configuration preserved.",
      });
    } catch (e: any) { res.status(500).json({ error: e.message }); }
  });
}
