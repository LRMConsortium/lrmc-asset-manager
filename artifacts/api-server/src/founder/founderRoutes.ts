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
}
