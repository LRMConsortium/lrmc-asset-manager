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
}
