/**
 * Founder Command Center (FCC)
 *
 * Authority:   ABOVE HQ — sovereign apex layer
 * Access:      Via the non-discoverable ⬡ mark in the Admin Dashboard
 * Route:       /hq/founder
 * Protection:  requireFounder (backend) + Founder-only render guard (frontend)
 *
 * Visual identity: #0A0A0A background · #D4AF37 gold · #FFB000 amber signal
 * Typography: serif titles · sans body
 * Motion: slow fade only — no bounce, no slide, no pop
 *
 * This page is invisible to Admin, Staff, Members, and the public.
 * No nav entry. No sidebar entry. No breadcrumbs.
 */
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { apiClient } from "../../../shared/utils/apiClient";

/* ── Palette ──────────────────────────────────────────────────────────── */
const C = {
  bg:      "#0A0A0A",
  panel:   "#1F1F1F",
  gold:    "#D4AF37",
  amber:   "#FFB000",
  white:   "#F5F5F5",
  muted:   "#6B6B6B",
  border:  "rgba(212,175,55,0.12)",
  divider: "rgba(212,175,55,0.08)",
};

/* ── Helpers ─────────────────────────────────────────────────────────── */
function fmt(cents, ccy = "USD") {
  if (cents == null) return "—";
  const n = Math.abs(cents) / 100;
  return ccy === "USD"
    ? `$${n.toLocaleString("en-US", { minimumFractionDigits: 2 })}`
    : `D ${n.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
}

function SovDivider() {
  return (
    <div style={{ height: 1, background: `linear-gradient(to right, transparent, ${C.gold}22, transparent)`, margin: "0 0 2.5rem" }} />
  );
}

function SovLabel({ children }) {
  return (
    <p style={{ fontFamily: "monospace", fontSize: 10, letterSpacing: "0.2em", textTransform: "uppercase", color: C.muted, marginBottom: 8 }}>
      {children}
    </p>
  );
}

function SovTitle({ children }) {
  return (
    <h2 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 18, fontWeight: 600, color: C.white, marginBottom: 6, letterSpacing: "0.01em" }}>
      {children}
    </h2>
  );
}

function SovSub({ children }) {
  return (
    <p style={{ fontSize: 12, color: C.muted, marginBottom: 24 }}>
      {children}
    </p>
  );
}

/* A single sovereign data row — no card, no tile, no border radius */
function DataRow({ label, value, signal }) {
  const valueColor = signal === "alert" ? C.amber : signal === "ok" ? "#5A9E6B" : C.white;
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", padding: "10px 0", borderBottom: `1px solid ${C.divider}` }}>
      <span style={{ fontSize: 12, color: C.muted }}>{label}</span>
      <span style={{ fontFamily: "monospace", fontSize: 13, color: valueColor }}>{value}</span>
    </div>
  );
}

/* A sovereign action button — austere, no fill */
function SovButton({ children, onClick, disabled, danger }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background: "none",
        border: `1px solid ${danger ? "#7A2222" : C.gold + "44"}`,
        color: danger ? "#C54444" : C.gold,
        fontFamily: "monospace",
        fontSize: 11,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        padding: "7px 16px",
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.4 : 1,
        transition: "opacity 0.3s",
      }}
    >
      {children}
    </button>
  );
}

/* A sovereign select — no decorative chrome */
function SovSelect({ value, onChange, children }) {
  return (
    <select
      value={value}
      onChange={onChange}
      style={{
        background: C.panel,
        border: `1px solid ${C.border}`,
        color: C.white,
        fontFamily: "monospace",
        fontSize: 12,
        padding: "6px 10px",
        width: "100%",
        outline: "none",
      }}
    >
      {children}
    </select>
  );
}

/* A sovereign text input */
function SovInput({ type = "text", placeholder, value, onChange, required, min, step }) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      required={required}
      min={min}
      step={step}
      style={{
        background: C.panel,
        border: `1px solid ${C.border}`,
        color: C.white,
        fontFamily: "monospace",
        fontSize: 12,
        padding: "6px 10px",
        width: "100%",
        outline: "none",
        boxSizing: "border-box",
      }}
    />
  );
}

/* ── Component ───────────────────────────────────────────────────────── */
export default function FounderCommandCenter() {
  const { user } = useAuth();

  /* Non-founder guard */
  if (user && user.role !== "founder") {
    return (
      <div style={{ minHeight: "100vh", background: C.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ textAlign: "center" }}>
          <p style={{ fontFamily: "monospace", fontSize: 11, color: "#7A2222", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 16 }}>
            Access Restricted
          </p>
          <Link to="/hq/admin" style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, textDecoration: "none" }}>
            ← Return to Admin
          </Link>
        </div>
      </div>
    );
  }

  const [treasury,    setTreasury]    = useState(null);
  const [risk,        setRisk]        = useState(null);
  const [settlements, setSettlements] = useState(null);
  const [ledger,      setLedger]      = useState(null);
  const [policies,      setPolicies]      = useState(null);
  const [rdRoadmap,     setRdRoadmap]     = useState(null);
  const [regions,       setRegions]       = useState(null);
  const [youthPrograms,   setYouthPrograms]   = useState(null);
  const [propRules,       setPropRules]       = useState(null);
  const [mktPolicies,     setMktPolicies]     = useState(null);
  // Batch 3
  const [compCases,       setCompCases]       = useState(null);
  const [compFilter,      setCompFilter]      = useState("all");
  const [bulletins,       setBulletins]       = useState(null);
  const [channels,        setChannels]        = useState(null);
  const [analyticsOvr,    setAnalyticsOvr]    = useState(null);
  const [analyticsTrends, setAnalyticsTrends] = useState(null);
  const [analyticsReg,    setAnalyticsReg]    = useState(null);
  const [analyticsAlerts, setAnalyticsAlerts] = useState(null);
  const [archiveEntries,  setArchiveEntries]  = useState(null);
  const [archiveDetail,   setArchiveDetail]   = useState(null);
  const [expansionPlans,  setExpansionPlans]  = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [processing,  setProcessing]  = useState(null);
  const [feedback,    setFeedback]    = useState(null);

  const [alloc, setAlloc] = useState({ sourceType: "usd_reserve", destType: "gmd_operational", amountCents: "", description: "" });
  const [adj,   setAdj]   = useState({ accountType: "usd_reserve", amountCents: "", description: "", direction: "credit" });

  // Batch 3 forms
  const [caseForm,       setCaseForm]       = useState({ source: "treasury", summary: "", severity: "medium" });
  const [resolveForm,    setResolveForm]    = useState({ caseId: "", resolutionNotes: "", severity: "medium" });
  const [policyLinkForm, setPolicyLinkForm] = useState({ caseId: "", policyId: "" });
  const [bulletinForm,   setBulletinForm]   = useState({ title: "", body: "", audience: "admin" });
  const [archiveForm,    setArchiveForm]    = useState({ title: "", narrative: "", linkedEngines: [], tags: "" });
  const [archiveTagForm, setArchiveTagForm] = useState({ entryId: "", tags: "" });
  const [expForm,        setExpForm]        = useState({ region: "", initialPhase: "explore", notes: "", targetDate: "" });
  const [expUpdateForm,  setExpUpdateForm]  = useState({ planId: "", phase: "explore", reason: "" });
  const [expLinkForm,    setExpLinkForm]    = useState({ planId: "", regionId: "" });

  // Youth forms
  const [youthForm,        setYouthForm]        = useState({ title: "", description: "", region: "Global", complianceLevel: "standard", status: "draft" });
  const [youthStatusForm,  setYouthStatusForm]  = useState({ programId: "", status: "active" });
  const [youthRegionForm,  setYouthRegionForm]  = useState({ programId: "", region: "" });
  const [youthCompForm,    setYouthCompForm]    = useState({ programId: "", complianceLevel: "standard" });
  // Property Registry forms
  const [propForm,         setPropForm]         = useState({ ruleName: "", ruleScope: "all", enforcementLevel: "standard", region: "Global" });
  const [propUpdateForm,   setPropUpdateForm]   = useState({ ruleId: "", enforcementLevel: "", region: "" });
  // Marketplace forms
  const [mktForm,          setMktForm]          = useState({ policyName: "", description: "", feeStructure: "", region: "Global" });
  const [mktUpdateForm,    setMktUpdateForm]    = useState({ policyId: "", feeStructure: "", region: "" });

  // Policy form
  const [policyForm, setPolicyForm] = useState({ name: "", scope: "members", content: "" });
  // R&D form
  const [rdForm, setRdForm] = useState({ title: "", description: "", targetSubsystem: "", status: "idea" });
  // Region forms
  const [regionForm,   setRegionForm]   = useState({ name: "", code: "", treasuryLimitCents: "", complianceLevel: "standard", dataResidency: "shared" });
  const [configForm,   setConfigForm]   = useState({ regionId: "", complianceLevel: "", dataResidency: "", treasuryLimitCents: "" });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [t, r, s, l, pol, rd, reg, youth, prop, mkt] = await Promise.all([
        apiClient("treasury/overview"),
        apiClient("treasury/risk/events"),
        apiClient("treasury/settlements"),
        apiClient("treasury/ledger?limit=50"),
        apiClient("founder/policy"),
        apiClient("founder/rd/roadmap"),
        apiClient("founder/regions"),
        apiClient("founder/youth/programs"),
        apiClient("founder/property/rules"),
        apiClient("founder/marketplace/policies"),
      ]);
      setTreasury(t);
      setRisk(r);
      setSettlements(s);
      setLedger(l);
      setPolicies(pol?.policies ?? []);
      setRdRoadmap(rd);
      setRegions(reg?.regions ?? []);
      setYouthPrograms(youth?.programs ?? []);
      setPropRules(prop?.rules ?? []);
      setMktPolicies(mkt?.policies ?? []);

      // Batch 3 — fire in parallel
      const [comp, bull, ch, aOvr, aTrend, aReg, aAlert, arch, exp] = await Promise.all([
        apiClient("founder/compliance/cases"),
        apiClient("founder/comms/bulletins"),
        apiClient("founder/comms/channels"),
        apiClient("founder/analytics/overview"),
        apiClient("founder/analytics/trends"),
        apiClient("founder/analytics/regions"),
        apiClient("founder/analytics/alerts"),
        apiClient("founder/archive/entries"),
        apiClient("founder/expansion/plan"),
      ]);
      setCompCases(comp?.cases ?? []);
      setBulletins(bull?.bulletins ?? []);
      setChannels(ch?.channels ?? []);
      setAnalyticsOvr(aOvr?.overview ?? null);
      setAnalyticsTrends(aTrend?.trends ?? []);
      setAnalyticsReg(aReg?.regions ?? []);
      setAnalyticsAlerts(aAlert?.alerts ?? []);
      setArchiveEntries(arch?.entries ?? []);
      setExpansionPlans(exp?.plans ?? []);
    } catch { /* sections render their own empty state */ }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const post = async (endpoint, body, label) => {
    setProcessing(label);
    setFeedback(null);
    try {
      const res = await apiClient(endpoint, "POST", body ?? {});
      setFeedback({ ok: true, msg: res?.message ?? `${label} completed.` });
      loadAll();
    } catch (e) {
      setFeedback({ ok: false, msg: e.message });
    } finally {
      setProcessing(null);
    }
  };

  const handleAllocate = async (e) => {
    e.preventDefault();
    await post("treasury/allocate", {
      sourceType:  alloc.sourceType,
      destType:    alloc.destType,
      amountCents: Math.round(parseFloat(alloc.amountCents) * 100),
      description: alloc.description,
    }, "allocate");
    setAlloc({ sourceType: "usd_reserve", destType: "gmd_operational", amountCents: "", description: "" });
  };

  const handleAdjust = async (e) => {
    e.preventDefault();
    await post("treasury/adjust", {
      accountType: adj.accountType,
      amountCents: Math.round(parseFloat(adj.amountCents) * 100),
      description: adj.description,
      direction:   adj.direction,
    }, "adjust");
    setAdj({ accountType: "usd_reserve", amountCents: "", description: "", direction: "credit" });
  };

  const handleBatchSettle = async () => {
    if (!window.confirm("Initiate batch settlement across all pending obligations?")) return;
    await post("treasury/settle/batch", null, "batch-settle");
  };

  const handleCreatePolicy = async (e) => {
    e.preventDefault();
    await post("founder/policy/create", policyForm, "policy-create");
    setPolicyForm({ name: "", scope: "members", content: "" });
  };
  const handleEnforcePolicy = (id) => post("founder/policy/enforce", { policyId: id }, `policy-enforce-${id}`);
  const handleRevokePolicy  = (id) => {
    if (!window.confirm("Revoke this policy?")) return;
    post("founder/policy/revoke", { policyId: id }, `policy-revoke-${id}`);
  };

  const handleCreateRd = async (e) => {
    e.preventDefault();
    await post("founder/rd/projects/create", {
      ...rdForm,
      targetSubsystem: rdForm.targetSubsystem || "General",
    }, "rd-create");
    setRdForm({ title: "", description: "", targetSubsystem: "", status: "idea" });
  };
  const handleRdStatus = (projectId, status) =>
    post("founder/rd/projects/status", { projectId, status }, `rd-status-${projectId}`);

  const handleAddRegion = async (e) => {
    e.preventDefault();
    await post("founder/regions/add", {
      ...regionForm,
      treasuryLimitCents: Math.round(parseFloat(regionForm.treasuryLimitCents || "0") * 100),
    }, "region-add");
    setRegionForm({ name: "", code: "", treasuryLimitCents: "", complianceLevel: "standard", dataResidency: "shared" });
  };
  const handleConfigRegion = async (e) => {
    e.preventDefault();
    const payload = { regionId: parseInt(configForm.regionId) };
    if (configForm.complianceLevel)    payload.complianceLevel    = configForm.complianceLevel;
    if (configForm.dataResidency)      payload.dataResidency      = configForm.dataResidency;
    if (configForm.treasuryLimitCents) payload.treasuryLimitCents = Math.round(parseFloat(configForm.treasuryLimitCents) * 100);
    await post("founder/regions/config", payload, "region-config");
    setConfigForm({ regionId: "", complianceLevel: "", dataResidency: "", treasuryLimitCents: "" });
  };
  const handleDeactivateRegion = (id) => {
    if (!window.confirm("Deactivate this region?")) return;
    post("founder/regions/deactivate", { regionId: id }, `region-deactivate-${id}`);
  };
  const handleActivateRegion = (id) =>
    post("founder/regions/activate", { regionId: id }, `region-activate-${id}`);

  /* ── Compliance handlers ─────────────────────────────────────────── */
  const handleOpenCase = async (e) => {
    e.preventDefault();
    await post("founder/compliance/open", caseForm, "comp-open");
    setCaseForm({ source: "treasury", summary: "", severity: "medium" });
  };
  const handleResolveCase = async (e) => {
    e.preventDefault();
    await post("founder/compliance/resolve", { caseId: parseInt(resolveForm.caseId), resolutionNotes: resolveForm.resolutionNotes, severity: resolveForm.severity }, "comp-resolve");
    setResolveForm({ caseId: "", resolutionNotes: "", severity: "medium" });
  };
  const handlePolicyLink = async (e) => {
    e.preventDefault();
    await post("founder/compliance/policy-link", { caseId: parseInt(policyLinkForm.caseId), policyId: parseInt(policyLinkForm.policyId) }, "comp-link");
    setPolicyLinkForm({ caseId: "", policyId: "" });
  };

  /* ── Comms handlers ──────────────────────────────────────────────── */
  const handlePublishBulletin = async (e) => {
    e.preventDefault();
    await post("founder/comms/publish", bulletinForm, "comms-publish");
    setBulletinForm({ title: "", body: "", audience: "admin" });
  };
  const handleRetractBulletin = (id) => {
    if (!window.confirm("Retract this bulletin?")) return;
    post("founder/comms/retract", { bulletinId: id }, `comms-retract-${id}`);
  };

  /* ── Archive handlers ────────────────────────────────────────────── */
  const handleAddArchiveEntry = async (e) => {
    e.preventDefault();
    const tags = archiveForm.tags.split(",").map(t => t.trim()).filter(Boolean);
    await post("founder/archive/add", { title: archiveForm.title, narrative: archiveForm.narrative, linkedEngines: archiveForm.linkedEngines, tags }, "archive-add");
    setArchiveForm({ title: "", narrative: "", linkedEngines: [], tags: "" });
  };
  const handleTagArchiveEntry = async (e) => {
    e.preventDefault();
    const tags = archiveTagForm.tags.split(",").map(t => t.trim()).filter(Boolean);
    await post("founder/archive/tag", { entryId: parseInt(archiveTagForm.entryId), tags }, "archive-tag");
    setArchiveTagForm({ entryId: "", tags: "" });
  };
  const handleViewArchiveEntry = async (id) => {
    try {
      const data = await apiClient(`founder/archive/${id}`);
      setArchiveDetail(data?.entry ?? null);
    } catch (_) {}
  };

  /* ── Expansion handlers ──────────────────────────────────────────── */
  const handleCreateExpPlan = async (e) => {
    e.preventDefault();
    await post("founder/expansion/create", { ...expForm, targetDate: expForm.targetDate || undefined }, "exp-create");
    setExpForm({ region: "", initialPhase: "explore", notes: "", targetDate: "" });
  };
  const handleUpdateExpPlan = async (e) => {
    e.preventDefault();
    await post("founder/expansion/update", { planId: parseInt(expUpdateForm.planId), phase: expUpdateForm.phase, reason: expUpdateForm.reason }, "exp-update");
    setExpUpdateForm({ planId: "", phase: "explore", reason: "" });
  };
  const handleLinkExpRegion = async (e) => {
    e.preventDefault();
    await post("founder/expansion/link-region", { planId: parseInt(expLinkForm.planId), regionId: parseInt(expLinkForm.regionId) }, "exp-link");
    setExpLinkForm({ planId: "", regionId: "" });
  };

  /* ── Youth handlers ─────────────────────────────────────────────── */
  const handleCreateYouth = async (e) => {
    e.preventDefault();
    await post("founder/youth/programs/create", youthForm, "youth-create");
    setYouthForm({ title: "", description: "", region: "Global", complianceLevel: "standard", status: "draft" });
  };
  const handleYouthStatus = async (e) => {
    e.preventDefault();
    await post("founder/youth/programs/status", { programId: parseInt(youthStatusForm.programId), status: youthStatusForm.status }, "youth-status");
  };
  const handleYouthRegion = async (e) => {
    e.preventDefault();
    await post("founder/youth/programs/region", { programId: parseInt(youthRegionForm.programId), region: youthRegionForm.region }, "youth-region");
    setYouthRegionForm({ programId: "", region: "" });
  };
  const handleYouthCompliance = async (e) => {
    e.preventDefault();
    await post("founder/youth/programs/compliance", { programId: parseInt(youthCompForm.programId), complianceLevel: youthCompForm.complianceLevel }, "youth-compliance");
  };

  /* ── Property Registry handlers ─────────────────────────────────── */
  const handleCreatePropRule = async (e) => {
    e.preventDefault();
    await post("founder/property/rules/create", propForm, "prop-create");
    setPropForm({ ruleName: "", ruleScope: "all", enforcementLevel: "standard", region: "Global" });
  };
  const handleUpdatePropRule = async (e) => {
    e.preventDefault();
    const payload = { ruleId: parseInt(propUpdateForm.ruleId) };
    if (propUpdateForm.enforcementLevel) payload.enforcementLevel = propUpdateForm.enforcementLevel;
    if (propUpdateForm.region)           payload.region           = propUpdateForm.region;
    await post("founder/property/rules/update", payload, "prop-update");
    setPropUpdateForm({ ruleId: "", enforcementLevel: "", region: "" });
  };
  const handleActivatePropRule   = (id) => post("founder/property/rules/activate",   { ruleId: id }, `prop-activate-${id}`);
  const handleDeactivatePropRule = (id) => {
    if (!window.confirm("Deactivate this registry rule?")) return;
    post("founder/property/rules/deactivate", { ruleId: id }, `prop-deactivate-${id}`);
  };

  /* ── Marketplace handlers ────────────────────────────────────────── */
  const handleCreateMktPolicy = async (e) => {
    e.preventDefault();
    await post("founder/marketplace/policies/create", { ...mktForm, feeStructure: mktForm.feeStructure || "Standard: 2.5% platform fee" }, "mkt-create");
    setMktForm({ policyName: "", description: "", feeStructure: "", region: "Global" });
  };
  const handleUpdateMktPolicy = async (e) => {
    e.preventDefault();
    const payload = { policyId: parseInt(mktUpdateForm.policyId) };
    if (mktUpdateForm.feeStructure) payload.feeStructure = mktUpdateForm.feeStructure;
    if (mktUpdateForm.region)       payload.region       = mktUpdateForm.region;
    await post("founder/marketplace/policies/update", payload, "mkt-update");
    setMktUpdateForm({ policyId: "", feeStructure: "", region: "" });
  };
  const handleActivateMktPolicy   = (id) => post("founder/marketplace/policies/activate",   { policyId: id }, `mkt-activate-${id}`);
  const handleDeactivateMktPolicy = (id) => {
    if (!window.confirm("Deactivate this marketplace policy?")) return;
    post("founder/marketplace/policies/deactivate", { policyId: id }, `mkt-deactivate-${id}`);
  };

  const reservePct    = treasury ? ((treasury.reserveRatio ?? 0) * 100).toFixed(1) : null;
  const openRisk      = risk?.aggregate?.open ?? 0;
  const criticalRisk  = risk?.aggregate?.critical ?? 0;
  const pendingSettle = settlements?.aggregate?.pending ?? 0;
  const overdueSettle = settlements?.aggregate?.overdue ?? 0;

  const today = new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  /* Aggregate audit-log-like view from ledger + risk */
  const auditRows = [
    ...(ledger?.entries ?? []).slice(0, 20).map(e => ({
      ts:        e.createdAt,
      subsystem: "treasury",
      action:    e.type,
      detail:    e.description,
      severity:  "info",
    })),
    ...(risk?.events ?? []).slice(0, 20).map(e => ({
      ts:        e.createdAt,
      subsystem: "risk",
      action:    e.status,
      detail:    e.description,
      severity:  e.severity === "critical" ? "critical" : e.severity === "high" ? "high" : "info",
    })),
  ].sort((a, b) => new Date(b.ts) - new Date(a.ts)).slice(0, 30);

  const sevColor = { critical: "#C54444", high: C.amber, medium: C.gold, info: C.muted };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, animation: "fcc-fade 0.6s ease" }}>
      <style>{`
        @keyframes fcc-fade { from { opacity: 0 } to { opacity: 1 } }
        * { box-sizing: border-box; }
      `}</style>

      {/* ── Thin gold sovereign line ─────────────────────────────────────── */}
      <div style={{ height: 1, background: `linear-gradient(to right, transparent, ${C.gold}50, transparent)` }} />

      {/* ── Header ───────────────────────────────────────────────────────── */}
      <header style={{ padding: "20px 40px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: `1px solid ${C.divider}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Link
            to="/hq/admin"
            style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, textDecoration: "none", letterSpacing: "0.1em" }}
          >
            ← HQ
          </Link>
          <div style={{ width: 1, height: 16, background: C.divider }} />
          {/* Crest — the only icon allowed */}
          <span style={{ fontSize: 20, color: C.gold, lineHeight: 1 }}>⬡</span>
          <div>
            <p style={{ fontFamily: "monospace", fontSize: 9, color: C.gold + "66", letterSpacing: "0.25em", textTransform: "uppercase", marginBottom: 2 }}>
              Classified · Sovereign Access
            </p>
            <p style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 15, fontWeight: 600, color: C.white, letterSpacing: "0.03em" }}>
              Founder Command Center
            </p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{user?.email}</span>
          <span style={{ fontFamily: "monospace", fontSize: 9, color: C.gold + "88", border: `1px solid ${C.gold}33`, padding: "3px 8px", letterSpacing: "0.15em" }}>
            FOUNDER
          </span>
          <Link
            to="/hq/founder/profile"
            style={{ fontFamily: "monospace", fontSize: 10, color: C.gold + "99", textDecoration: "none", letterSpacing: "0.1em", borderBottom: `1px solid ${C.gold}33`, paddingBottom: 1 }}
          >
            Profile
          </Link>
          <button
            onClick={loadAll}
            style={{ background: "none", border: "none", fontFamily: "monospace", fontSize: 10, color: C.muted, cursor: "pointer", letterSpacing: "0.1em" }}
          >
            Refresh
          </button>
        </div>
      </header>

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <main style={{ maxWidth: 900, margin: "0 auto", padding: "48px 40px" }}>

        {/* ── Founder Quick Nav ─────────────────────────────────────────── */}
        <div style={{ display: "flex", gap: 12, marginBottom: 40 }}>
          {[
            { to: "/hq/founder/profile", icon: "◉", label: "My Profile",        sub: "Info · Security · Messages"   },
            { to: "/hq/admin",           icon: "⬡", label: "Admin Area",        sub: "Members · Treasury · Docs"    },
            { to: "/hq/backoffice",      icon: "▣", label: "Back Office",       sub: "Cases · Intake · Automation"  },
            { to: "/hq/founder/cleanup", icon: "⊘", label: "Pre-Launch Cleanup", sub: "Wipe test data before go-live" },
          ].map(({ to, icon, label, sub }) => (
            <Link
              key={to}
              to={to}
              style={{
                flex: 1, padding: "14px 18px",
                border: `1px solid ${label === "My Profile" ? C.gold + "44" : C.border}`,
                background: label === "My Profile" ? `linear-gradient(135deg, ${C.gold}08, transparent)` : "transparent",
                textDecoration: "none",
                display: "block",
                transition: "border-color 0.2s",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                <span style={{ fontSize: 14, color: label === "My Profile" ? C.gold : C.muted }}>{icon}</span>
                <span style={{ fontFamily: "monospace", fontSize: 11, color: label === "My Profile" ? C.gold : C.white, letterSpacing: "0.08em" }}>
                  {label}
                </span>
              </div>
              <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.12em", margin: 0 }}>{sub}</p>
            </Link>
          ))}
        </div>

        {/* Page identity */}
        <div style={{ marginBottom: 48 }}>
          <p style={{ fontFamily: "monospace", fontSize: 10, color: C.gold + "55", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 10 }}>
            {today}
          </p>
          <h1 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 28, fontWeight: 600, color: C.white, marginBottom: 8, letterSpacing: "0.02em" }}>
            Sovereign Overview
          </h1>
          <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.6 }}>
            Platform-wide governance, treasury control, and institutional risk oversight. Every action performed here is audit-logged with founder identity, IP, timestamp, and before/after values.
          </p>
        </div>

        {/* Feedback */}
        {feedback && (
          <div style={{
            marginBottom: 32,
            padding: "12px 16px",
            border: `1px solid ${feedback.ok ? "#2E5E3A" : "#7A2222"}`,
            fontFamily: "monospace",
            fontSize: 12,
            color: feedback.ok ? "#5A9E6B" : "#C54444",
            animation: "fcc-fade 0.4s ease",
          }}>
            {feedback.ok ? "✓" : "✗"}  {feedback.msg}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            I. SOVEREIGN OVERVIEW
        ══════════════════════════════════════════════════════════════ */}
        <SovDivider />

        <SovLabel>I — Sovereign Overview</SovLabel>
        <SovTitle>Platform Status</SovTitle>
        <SovSub>Live treasury, risk, compliance, and settlement aggregates</SovSub>

        {loading ? (
          <div style={{ color: C.muted, fontFamily: "monospace", fontSize: 11, letterSpacing: "0.15em", paddingBottom: 32 }}>
            Loading…
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 48px", marginBottom: 40 }}>
            <div>
              <DataRow label="USD Reserve Balance"   value={fmt(treasury?.usdBalanceCents, "USD")} />
              <DataRow label="GMD Operational"        value={fmt(treasury?.gmdBalanceCents, "GMD")} />
              <DataRow
                label="Reserve Ratio"
                value={reservePct != null ? `${reservePct}%` : "—"}
                signal={reservePct != null && parseFloat(reservePct) >= 25 ? "ok" : "alert"}
              />
            </div>
            <div>
              <DataRow
                label="Open Risk Events"
                value={openRisk > 0 ? `${openRisk} open${criticalRisk > 0 ? ` · ${criticalRisk} critical` : ""}` : "None"}
                signal={criticalRisk > 0 ? "alert" : openRisk > 0 ? "warn" : "ok"}
              />
              <DataRow
                label="Pending Settlements"
                value={pendingSettle > 0 ? `${pendingSettle} pending${overdueSettle > 0 ? ` · ${overdueSettle} overdue` : ""}` : "None"}
                signal={overdueSettle > 0 ? "alert" : "ok"}
              />
              <DataRow label="Compliance Status"  value="Operational" signal="ok" />
              <DataRow label="System Health"       value="All systems nominal" signal="ok" />
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            II. FOUNDER CONTROLS
        ══════════════════════════════════════════════════════════════ */}
        <SovDivider />

        <SovLabel>II — Founder Controls</SovLabel>
        <SovTitle>Treasury Master Controls</SovTitle>
        <SovSub>Fund allocation and balance adjustment — Founder exclusive authority</SovSub>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 48px", marginBottom: 40 }}>

          {/* Allocate */}
          <form onSubmit={handleAllocate} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <p style={{ fontFamily: "monospace", fontSize: 10, color: C.gold + "88", letterSpacing: "0.15em", textTransform: "uppercase", borderBottom: `1px solid ${C.divider}`, paddingBottom: 8, marginBottom: 4 }}>
              Allocate Funds
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <SovLabel>From Account</SovLabel>
                <SovSelect value={alloc.sourceType} onChange={e => setAlloc({...alloc, sourceType: e.target.value})}>
                  <option value="usd_reserve">USD Reserve</option>
                  <option value="gmd_operational">GMD Operational</option>
                </SovSelect>
              </div>
              <div>
                <SovLabel>To Account</SovLabel>
                <SovSelect value={alloc.destType} onChange={e => setAlloc({...alloc, destType: e.target.value})}>
                  <option value="gmd_operational">GMD Operational</option>
                  <option value="usd_reserve">USD Reserve</option>
                </SovSelect>
              </div>
            </div>
            <div>
              <SovLabel>Amount</SovLabel>
              <SovInput type="number" min="0.01" step="0.01" placeholder="0.00" value={alloc.amountCents} onChange={e => setAlloc({...alloc, amountCents: e.target.value})} required />
            </div>
            <div>
              <SovLabel>Institutional Memo</SovLabel>
              <SovInput placeholder="Revenue redistribution…" value={alloc.description} onChange={e => setAlloc({...alloc, description: e.target.value})} required />
            </div>
            <div>
              <SovButton type="submit" disabled={!!processing}>
                {processing === "allocate" ? "Processing…" : "Execute Allocation"}
              </SovButton>
            </div>
          </form>

          {/* Adjust */}
          <form onSubmit={handleAdjust} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <p style={{ fontFamily: "monospace", fontSize: 10, color: C.gold + "88", letterSpacing: "0.15em", textTransform: "uppercase", borderBottom: `1px solid ${C.divider}`, paddingBottom: 8, marginBottom: 4 }}>
              Manual Balance Adjustment
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div>
                <SovLabel>Account</SovLabel>
                <SovSelect value={adj.accountType} onChange={e => setAdj({...adj, accountType: e.target.value})}>
                  <option value="usd_reserve">USD Reserve</option>
                  <option value="gmd_operational">GMD Operational</option>
                </SovSelect>
              </div>
              <div>
                <SovLabel>Direction</SovLabel>
                <SovSelect value={adj.direction} onChange={e => setAdj({...adj, direction: e.target.value})}>
                  <option value="credit">Credit  (+)</option>
                  <option value="debit">Debit  (−)</option>
                </SovSelect>
              </div>
            </div>
            <div>
              <SovLabel>Amount</SovLabel>
              <SovInput type="number" min="0.01" step="0.01" placeholder="0.00" value={adj.amountCents} onChange={e => setAdj({...adj, amountCents: e.target.value})} required />
            </div>
            <div>
              <SovLabel>Reason</SovLabel>
              <SovInput placeholder="Reconciliation memo…" value={adj.description} onChange={e => setAdj({...adj, description: e.target.value})} required />
            </div>
            <div>
              <SovButton type="submit" disabled={!!processing}>
                {processing === "adjust" ? "Processing…" : "Apply Adjustment"}
              </SovButton>
            </div>
          </form>
        </div>

        {/* Settlement command */}
        <div style={{ borderTop: `1px solid ${C.divider}`, paddingTop: 24, marginBottom: 8 }}>
          <p style={{ fontFamily: "monospace", fontSize: 10, color: C.gold + "88", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 16 }}>
            Settlement Command
          </p>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ fontFamily: "monospace", fontSize: 12, color: C.muted }}>
              {settlements?.aggregate
                ? `${pendingSettle} pending · D ${(((settlements.aggregate.pendingCents ?? 0) / 100)).toLocaleString()} · ${settlements.aggregate.settled ?? 0} settled`
                : "—"}
            </div>
            <SovButton onClick={handleBatchSettle} disabled={!!processing || pendingSettle === 0}>
              {processing === "batch-settle" ? "Running…" : "Run Batch Settlement"}
            </SovButton>
          </div>
        </div>

        {/* System stubs — remaining */}
        <div style={{ marginTop: 40, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 48px" }}>
          {[
            { label: "System Overrides", status: "No active overrides" },
            { label: "Audit Logging",    status: "All actions logged · see § VII below" },
          ].map(({ label, status }) => (
            <DataRow key={label} label={label} value={status} />
          ))}
        </div>

        {/* ══════════════════════════════════════════════════════════════
            IV. POLICY ENGINE
        ══════════════════════════════════════════════════════════════ */}
        <SovDivider />

        <SovLabel>IV — Policy Engine</SovLabel>
        <SovTitle>Institutional Policy</SovTitle>
        <SovSub>Create, enforce, and revoke policies across all LRMC subsystems. Enforced policies cascade to HQ → Admin → Backoffice → Members.</SovSub>

        {/* Policy list */}
        {loading ? (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted }}>Loading…</p>
        ) : policies?.length > 0 ? (
          <div style={{ borderTop: `1px solid ${C.divider}`, marginBottom: 32 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 90px 90px 110px", gap: "0 16px", padding: "8px 0", borderBottom: `1px solid ${C.divider}` }}>
              {["Policy Name", "Scope", "Status", "Actions"].map(h => (
                <span key={h} style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.18em", textTransform: "uppercase" }}>{h}</span>
              ))}
            </div>
            {policies.map(pol => {
              const statusColor = pol.status === "active" ? "#5A9E6B" : pol.status === "revoked" ? "#7A2222" : C.muted;
              return (
                <div key={pol.id} style={{ display: "grid", gridTemplateColumns: "1fr 90px 90px 110px", gap: "0 16px", padding: "10px 0", borderBottom: `1px solid ${C.divider}`, alignItems: "center" }}>
                  <span style={{ fontSize: 12, color: C.white + "CC" }}>{pol.name}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.gold + "88" }}>{pol.scope}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: statusColor }}>{pol.status}</span>
                  <div style={{ display: "flex", gap: 8 }}>
                    {pol.status !== "active" && pol.status !== "revoked" && (
                      <button onClick={() => handleEnforcePolicy(pol.id)} disabled={!!processing}
                        style={{ background: "none", border: `1px solid ${C.gold}44`, color: C.gold, fontFamily: "monospace", fontSize: 9, padding: "3px 8px", cursor: "pointer", letterSpacing: "0.1em", opacity: processing ? 0.4 : 1 }}>
                        Enforce
                      </button>
                    )}
                    {pol.status === "active" && (
                      <button onClick={() => handleRevokePolicy(pol.id)} disabled={!!processing}
                        style={{ background: "none", border: "1px solid #7A2222", color: "#C54444", fontFamily: "monospace", fontSize: 9, padding: "3px 8px", cursor: "pointer", letterSpacing: "0.1em", opacity: processing ? 0.4 : 1 }}>
                        Revoke
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted, marginBottom: 32 }}>No policies yet.</p>
        )}

        {/* Create policy form */}
        <form onSubmit={handleCreatePolicy} style={{ display: "grid", gridTemplateColumns: "1fr 120px 1fr auto", gap: 12, alignItems: "end" }}>
          <div>
            <SovLabel>Policy Name</SovLabel>
            <SovInput placeholder="Rent arrears enforcement…" value={policyForm.name} onChange={e => setPolicyForm({...policyForm, name: e.target.value})} required />
          </div>
          <div>
            <SovLabel>Scope</SovLabel>
            <SovSelect value={policyForm.scope} onChange={e => setPolicyForm({...policyForm, scope: e.target.value})}>
              <option value="members">Members</option>
              <option value="staff">Staff</option>
              <option value="treasury">Treasury</option>
              <option value="documents">Documents</option>
              <option value="regions">Regions</option>
              <option value="system">System</option>
            </SovSelect>
          </div>
          <div>
            <SovLabel>Directive</SovLabel>
            <SovInput placeholder="All members must submit KYC within 30 days…" value={policyForm.content} onChange={e => setPolicyForm({...policyForm, content: e.target.value})} required />
          </div>
          <SovButton type="submit" disabled={!!processing}>
            {processing === "policy-create" ? "Creating…" : "Create Policy"}
          </SovButton>
        </form>

        {/* ══════════════════════════════════════════════════════════════
            V. R&D ENGINE
        ══════════════════════════════════════════════════════════════ */}
        <SovDivider />

        <SovLabel>V — R&D Engine</SovLabel>
        <SovTitle>Innovation Pipeline</SovTitle>
        <SovSub>Formally birth new engines before they become live modules. Advance projects through Idea → Prototype → Pilot → Production.</SovSub>

        {/* Pipeline columns */}
        {loading ? (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted }}>Loading…</p>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 24, marginBottom: 32 }}>
            {["idea", "prototype", "pilot", "production"].map(stage => {
              const stageColor = { idea: C.muted, prototype: C.gold + "99", pilot: C.amber, production: "#5A9E6B" }[stage];
              const projects = rdRoadmap?.pipeline?.[stage] ?? [];
              return (
                <div key={stage}>
                  <p style={{ fontFamily: "monospace", fontSize: 9, color: stageColor, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 12, borderBottom: `1px solid ${stageColor}44`, paddingBottom: 6 }}>
                    {stage} · {projects.length}
                  </p>
                  {projects.length === 0 ? (
                    <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted + "66" }}>—</p>
                  ) : projects.map(p => (
                    <div key={p.id} style={{ marginBottom: 12 }}>
                      <p style={{ fontSize: 12, color: C.white + "CC", marginBottom: 2 }}>{p.title}</p>
                      <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, marginBottom: 6 }}>{p.targetSubsystem}</p>
                      {stage !== "production" && (
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          {["prototype","pilot","production"]
                            .filter(s => s !== stage)
                            .map(s => (
                              <button key={s} onClick={() => handleRdStatus(p.id, s)} disabled={!!processing}
                                style={{ background: "none", border: `1px solid ${C.gold}33`, color: C.gold + "88", fontFamily: "monospace", fontSize: 8, padding: "2px 6px", cursor: "pointer", letterSpacing: "0.08em", opacity: processing ? 0.4 : 1 }}>
                                → {s}
                              </button>
                            ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}

        {/* Create R&D project */}
        <form onSubmit={handleCreateRd} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 110px auto", gap: 12, alignItems: "end" }}>
          <div>
            <SovLabel>Project Title</SovLabel>
            <SovInput placeholder="Youth Employment Engine v1…" value={rdForm.title} onChange={e => setRdForm({...rdForm, title: e.target.value})} required />
          </div>
          <div>
            <SovLabel>Description</SovLabel>
            <SovInput placeholder="Connects youth to local employers…" value={rdForm.description} onChange={e => setRdForm({...rdForm, description: e.target.value})} required />
          </div>
          <div>
            <SovLabel>Target Subsystem</SovLabel>
            <SovSelect value={rdForm.targetSubsystem} onChange={e => setRdForm({...rdForm, targetSubsystem: e.target.value})}>
              <option value="">— Select —</option>
              {["Marketplace","Property Registry","Treasury","Mobility","Construction","Youth Employment","Documents","Compliance","Platform"].map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </SovSelect>
          </div>
          <div>
            <SovLabel>Stage</SovLabel>
            <SovSelect value={rdForm.status} onChange={e => setRdForm({...rdForm, status: e.target.value})}>
              <option value="idea">Idea</option>
              <option value="prototype">Prototype</option>
              <option value="pilot">Pilot</option>
            </SovSelect>
          </div>
          <SovButton type="submit" disabled={!!processing}>
            {processing === "rd-create" ? "Birthing…" : "Birth Project"}
          </SovButton>
        </form>

        {/* ══════════════════════════════════════════════════════════════
            VI. REGION EXPANSION ENGINE
        ══════════════════════════════════════════════════════════════ */}
        <SovDivider />

        <SovLabel>VI — Region Expansion Engine</SovLabel>
        <SovTitle>Geographic Sovereignty</SovTitle>
        <SovSub>Control where LRMC operates. Set treasury limits, compliance levels, and data residency per jurisdiction.</SovSub>

        {/* Region list */}
        {loading ? (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted }}>Loading…</p>
        ) : regions?.length > 0 ? (
          <div style={{ borderTop: `1px solid ${C.divider}`, marginBottom: 32 }}>
            <div style={{ display: "grid", gridTemplateColumns: "60px 1fr 80px 100px 90px 120px", gap: "0 16px", padding: "8px 0", borderBottom: `1px solid ${C.divider}` }}>
              {["Code", "Name", "Status", "Compliance", "Residency", "Actions"].map(h => (
                <span key={h} style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.18em", textTransform: "uppercase" }}>{h}</span>
              ))}
            </div>
            {regions.map(reg => {
              const statusColor = reg.status === "active" ? "#5A9E6B" : reg.status === "deactivated" ? "#7A2222" : C.muted;
              return (
                <div key={reg.id} style={{ display: "grid", gridTemplateColumns: "60px 1fr 80px 100px 90px 120px", gap: "0 16px", padding: "10px 0", borderBottom: `1px solid ${C.divider}`, alignItems: "center" }}>
                  <span style={{ fontFamily: "monospace", fontSize: 11, color: C.gold + "99" }}>{reg.code}</span>
                  <span style={{ fontSize: 12, color: C.white + "CC" }}>{reg.name}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: statusColor }}>{reg.status}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{reg.complianceLevel}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{reg.dataResidency}</span>
                  <div style={{ display: "flex", gap: 8 }}>
                    {reg.status !== "active" && (
                      <button onClick={() => handleActivateRegion(reg.id)} disabled={!!processing}
                        style={{ background: "none", border: `1px solid ${C.gold}44`, color: C.gold, fontFamily: "monospace", fontSize: 8, padding: "3px 8px", cursor: "pointer", opacity: processing ? 0.4 : 1 }}>
                        Activate
                      </button>
                    )}
                    {reg.status === "active" && (
                      <button onClick={() => handleDeactivateRegion(reg.id)} disabled={!!processing}
                        style={{ background: "none", border: "1px solid #7A2222", color: "#C54444", fontFamily: "monospace", fontSize: 8, padding: "3px 8px", cursor: "pointer", opacity: processing ? 0.4 : 1 }}>
                        Deactivate
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted, marginBottom: 32 }}>No regions registered yet.</p>
        )}

        {/* Add region */}
        <div style={{ marginBottom: 24 }}>
          <p style={{ fontFamily: "monospace", fontSize: 10, color: C.gold + "88", letterSpacing: "0.15em", textTransform: "uppercase", borderBottom: `1px solid ${C.divider}`, paddingBottom: 8, marginBottom: 16 }}>
            Register New Region
          </p>
          <form onSubmit={handleAddRegion} style={{ display: "grid", gridTemplateColumns: "1fr 70px 1fr 120px 100px auto", gap: 12, alignItems: "end" }}>
            <div>
              <SovLabel>Name</SovLabel>
              <SovInput placeholder="Gambia" value={regionForm.name} onChange={e => setRegionForm({...regionForm, name: e.target.value})} required />
            </div>
            <div>
              <SovLabel>Code</SovLabel>
              <SovInput placeholder="GM" value={regionForm.code} onChange={e => setRegionForm({...regionForm, code: e.target.value.toUpperCase()})} required />
            </div>
            <div>
              <SovLabel>Treasury Limit</SovLabel>
              <SovInput type="number" min="0" step="0.01" placeholder="0.00" value={regionForm.treasuryLimitCents} onChange={e => setRegionForm({...regionForm, treasuryLimitCents: e.target.value})} />
            </div>
            <div>
              <SovLabel>Compliance</SovLabel>
              <SovSelect value={regionForm.complianceLevel} onChange={e => setRegionForm({...regionForm, complianceLevel: e.target.value})}>
                <option value="minimal">Minimal</option>
                <option value="standard">Standard</option>
                <option value="enhanced">Enhanced</option>
                <option value="strict">Strict</option>
              </SovSelect>
            </div>
            <div>
              <SovLabel>Residency</SovLabel>
              <SovSelect value={regionForm.dataResidency} onChange={e => setRegionForm({...regionForm, dataResidency: e.target.value})}>
                <option value="shared">Shared</option>
                <option value="local">Local</option>
                <option value="sovereign">Sovereign</option>
              </SovSelect>
            </div>
            <SovButton type="submit" disabled={!!processing}>
              {processing === "region-add" ? "Adding…" : "Add Region"}
            </SovButton>
          </form>
        </div>

        {/* Configure region */}
        <div>
          <p style={{ fontFamily: "monospace", fontSize: 10, color: C.gold + "88", letterSpacing: "0.15em", textTransform: "uppercase", borderBottom: `1px solid ${C.divider}`, paddingBottom: 8, marginBottom: 16 }}>
            Adjust Region Settings
          </p>
          <form onSubmit={handleConfigRegion} style={{ display: "grid", gridTemplateColumns: "140px 1fr 120px 100px auto", gap: 12, alignItems: "end" }}>
            <div>
              <SovLabel>Region</SovLabel>
              <SovSelect value={configForm.regionId} onChange={e => setConfigForm({...configForm, regionId: e.target.value})}>
                <option value="">— Select —</option>
                {(regions ?? []).map(r => <option key={r.id} value={r.id}>{r.code} — {r.name}</option>)}
              </SovSelect>
            </div>
            <div>
              <SovLabel>Treasury Limit Override</SovLabel>
              <SovInput type="number" min="0" step="0.01" placeholder="Leave blank to keep" value={configForm.treasuryLimitCents} onChange={e => setConfigForm({...configForm, treasuryLimitCents: e.target.value})} />
            </div>
            <div>
              <SovLabel>Compliance</SovLabel>
              <SovSelect value={configForm.complianceLevel} onChange={e => setConfigForm({...configForm, complianceLevel: e.target.value})}>
                <option value="">— Unchanged —</option>
                <option value="minimal">Minimal</option>
                <option value="standard">Standard</option>
                <option value="enhanced">Enhanced</option>
                <option value="strict">Strict</option>
              </SovSelect>
            </div>
            <div>
              <SovLabel>Residency</SovLabel>
              <SovSelect value={configForm.dataResidency} onChange={e => setConfigForm({...configForm, dataResidency: e.target.value})}>
                <option value="">— Unchanged —</option>
                <option value="shared">Shared</option>
                <option value="local">Local</option>
                <option value="sovereign">Sovereign</option>
              </SovSelect>
            </div>
            <SovButton type="submit" disabled={!!processing || !configForm.regionId}>
              {processing === "region-config" ? "Updating…" : "Apply Settings"}
            </SovButton>
          </form>
        </div>

        {/* ══════════════════════════════════════════════════════════════
            VII. INSTITUTIONAL LOGS
        ══════════════════════════════════════════════════════════════ */}
        <SovDivider />
        <div style={{ marginTop: 8 }}>
          <SovLabel>III — Institutional Logs</SovLabel>
          <SovTitle>Audit Trail</SovTitle>
          <SovSub>All treasury ledger entries, risk events, escalations, and overrides — 30 most recent</SovSub>

          {loading ? (
            <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted, letterSpacing: "0.12em" }}>Loading…</p>
          ) : auditRows.length === 0 ? (
            <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted, letterSpacing: "0.12em" }}>No audit entries.</p>
          ) : (
            <div style={{ borderTop: `1px solid ${C.divider}` }}>
              {/* Header */}
              <div style={{ display: "grid", gridTemplateColumns: "120px 90px 90px 1fr", gap: "0 24px", padding: "8px 0", borderBottom: `1px solid ${C.divider}` }}>
                {["Timestamp", "Subsystem", "Severity", "Detail"].map(h => (
                  <span key={h} style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.18em", textTransform: "uppercase" }}>{h}</span>
                ))}
              </div>
              {auditRows.map((row, i) => (
                <div
                  key={i}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "120px 90px 90px 1fr",
                    gap: "0 24px",
                    padding: "9px 0",
                    borderBottom: `1px solid ${C.divider}`,
                  }}
                >
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>
                    {new Date(row.ts).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                  </span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.gold + "88", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                    {row.subsystem}
                  </span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: sevColor[row.severity] ?? C.muted }}>
                    {row.severity}
                  </span>
                  <span style={{ fontSize: 12, color: C.white + "CC", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={row.detail}>
                    {row.detail || row.action}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ══════════════════════════════════════════════════════════════
            VIII. YOUTH EMPLOYMENT ENGINE
        ══════════════════════════════════════════════════════════════ */}
        <SovDivider />

        <SovLabel>VIII — Youth Employment Engine</SovLabel>
        <SovTitle>Youth Programs</SovTitle>
        <SovSub>Govern youth employment programs across LRMC regions. Set status, region, and compliance level per program.</SovSub>

        {/* Program table */}
        {loading ? (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted }}>Loading…</p>
        ) : youthPrograms?.length > 0 ? (
          <div style={{ borderTop: `1px solid ${C.divider}`, marginBottom: 32 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 90px 90px 90px 120px", gap: "0 12px", padding: "8px 0", borderBottom: `1px solid ${C.divider}` }}>
              {["Program", "Region", "Status", "Compliance", "Actions"].map(h => (
                <span key={h} style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.18em", textTransform: "uppercase" }}>{h}</span>
              ))}
            </div>
            {youthPrograms.map(p => {
              const sc = p.status === "active" ? "#5A9E6B" : p.status === "retired" ? "#7A2222" : p.status === "paused" ? C.amber : C.muted;
              return (
                <div key={p.id} style={{ display: "grid", gridTemplateColumns: "1fr 90px 90px 90px 120px", gap: "0 12px", padding: "10px 0", borderBottom: `1px solid ${C.divider}`, alignItems: "center" }}>
                  <div>
                    <span style={{ fontSize: 12, color: C.white + "CC" }}>{p.title}</span>
                    <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, marginTop: 2 }}>{p.description.slice(0, 60)}{p.description.length > 60 ? "…" : ""}</p>
                  </div>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.gold + "88" }}>{p.region}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: sc }}>{p.status}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{p.complianceLevel}</span>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {p.status !== "active" && (
                      <button onClick={() => post("founder/youth/programs/status", { programId: p.id, status: "active" }, `youth-status-${p.id}`)} disabled={!!processing}
                        style={{ background: "none", border: `1px solid ${C.gold}44`, color: C.gold, fontFamily: "monospace", fontSize: 8, padding: "3px 7px", cursor: "pointer", opacity: processing ? 0.4 : 1 }}>
                        Activate
                      </button>
                    )}
                    {p.status === "active" && (
                      <button onClick={() => post("founder/youth/programs/status", { programId: p.id, status: "paused" }, `youth-status-${p.id}`)} disabled={!!processing}
                        style={{ background: "none", border: `1px solid ${C.amber}55`, color: C.amber, fontFamily: "monospace", fontSize: 8, padding: "3px 7px", cursor: "pointer", opacity: processing ? 0.4 : 1 }}>
                        Pause
                      </button>
                    )}
                    {p.status !== "retired" && (
                      <button onClick={() => post("founder/youth/programs/status", { programId: p.id, status: "retired" }, `youth-status-${p.id}`)} disabled={!!processing}
                        style={{ background: "none", border: "1px solid #7A2222", color: "#C54444", fontFamily: "monospace", fontSize: 8, padding: "3px 7px", cursor: "pointer", opacity: processing ? 0.4 : 1 }}>
                        Retire
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted, marginBottom: 32 }}>No youth programs registered.</p>
        )}

        {/* Create program + region + compliance forms */}
        <form onSubmit={handleCreateYouth} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 120px 120px auto", gap: 12, alignItems: "end", marginBottom: 16 }}>
          <div>
            <SovLabel>Program Title</SovLabel>
            <SovInput placeholder="Artisan Skills Accelerator…" value={youthForm.title} onChange={e => setYouthForm({...youthForm, title: e.target.value})} required />
          </div>
          <div>
            <SovLabel>Description</SovLabel>
            <SovInput placeholder="Trains youth in trade skills…" value={youthForm.description} onChange={e => setYouthForm({...youthForm, description: e.target.value})} required />
          </div>
          <div>
            <SovLabel>Region</SovLabel>
            <SovInput placeholder="Gambia" value={youthForm.region} onChange={e => setYouthForm({...youthForm, region: e.target.value})} />
          </div>
          <div>
            <SovLabel>Compliance</SovLabel>
            <SovSelect value={youthForm.complianceLevel} onChange={e => setYouthForm({...youthForm, complianceLevel: e.target.value})}>
              <option value="minimal">Minimal</option>
              <option value="standard">Standard</option>
              <option value="enhanced">Enhanced</option>
              <option value="strict">Strict</option>
            </SovSelect>
          </div>
          <SovButton type="submit" disabled={!!processing}>{processing === "youth-create" ? "Creating…" : "Create Program"}</SovButton>
        </form>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 48px" }}>
          <form onSubmit={handleYouthRegion} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 12, alignItems: "end" }}>
            <div>
              <SovLabel>Program</SovLabel>
              <SovSelect value={youthRegionForm.programId} onChange={e => setYouthRegionForm({...youthRegionForm, programId: e.target.value})}>
                <option value="">— Select —</option>
                {(youthPrograms ?? []).map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
              </SovSelect>
            </div>
            <div>
              <SovLabel>Assign Region</SovLabel>
              <SovInput placeholder="Sierra Leone" value={youthRegionForm.region} onChange={e => setYouthRegionForm({...youthRegionForm, region: e.target.value})} required />
            </div>
            <SovButton type="submit" disabled={!!processing || !youthRegionForm.programId}>Assign Region</SovButton>
          </form>
          <form onSubmit={handleYouthCompliance} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 12, alignItems: "end" }}>
            <div>
              <SovLabel>Program</SovLabel>
              <SovSelect value={youthCompForm.programId} onChange={e => setYouthCompForm({...youthCompForm, programId: e.target.value})}>
                <option value="">— Select —</option>
                {(youthPrograms ?? []).map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
              </SovSelect>
            </div>
            <div>
              <SovLabel>Compliance Level</SovLabel>
              <SovSelect value={youthCompForm.complianceLevel} onChange={e => setYouthCompForm({...youthCompForm, complianceLevel: e.target.value})}>
                <option value="minimal">Minimal</option>
                <option value="standard">Standard</option>
                <option value="enhanced">Enhanced</option>
                <option value="strict">Strict</option>
              </SovSelect>
            </div>
            <SovButton type="submit" disabled={!!processing || !youthCompForm.programId}>Set Compliance</SovButton>
          </form>
        </div>

        {/* ══════════════════════════════════════════════════════════════
            IX. PROPERTY REGISTRY ENGINE
        ══════════════════════════════════════════════════════════════ */}
        <SovDivider />

        <SovLabel>IX — Property Registry Engine</SovLabel>
        <SovTitle>Registry Rules</SovTitle>
        <SovSub>Define and enforce property registry rules across jurisdictions. Rules cascade from Founder → Admin → Property operators.</SovSub>

        {/* Rules table */}
        {loading ? (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted }}>Loading…</p>
        ) : propRules?.length > 0 ? (
          <div style={{ borderTop: `1px solid ${C.divider}`, marginBottom: 32 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 90px 100px 90px 120px", gap: "0 12px", padding: "8px 0", borderBottom: `1px solid ${C.divider}` }}>
              {["Rule Name", "Scope", "Enforcement", "Region", "Actions"].map(h => (
                <span key={h} style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.18em", textTransform: "uppercase" }}>{h}</span>
              ))}
            </div>
            {propRules.map(r => {
              const sc = r.status === "active" ? "#5A9E6B" : r.status === "deactivated" ? "#7A2222" : C.muted;
              const ec = r.enforcementLevel === "absolute" ? C.amber : r.enforcementLevel === "mandatory" ? C.gold : C.muted;
              return (
                <div key={r.id} style={{ display: "grid", gridTemplateColumns: "1fr 90px 100px 90px 120px", gap: "0 12px", padding: "10px 0", borderBottom: `1px solid ${C.divider}`, alignItems: "center" }}>
                  <span style={{ fontSize: 12, color: C.white + "CC" }}>{r.ruleName}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.gold + "88" }}>{r.ruleScope}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: ec }}>{r.enforcementLevel}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{r.region}</span>
                  <div style={{ display: "flex", gap: 6 }}>
                    {r.status !== "active" && (
                      <button onClick={() => handleActivatePropRule(r.id)} disabled={!!processing}
                        style={{ background: "none", border: `1px solid ${C.gold}44`, color: C.gold, fontFamily: "monospace", fontSize: 8, padding: "3px 7px", cursor: "pointer", opacity: processing ? 0.4 : 1 }}>
                        Activate
                      </button>
                    )}
                    {r.status === "active" && (
                      <button onClick={() => handleDeactivatePropRule(r.id)} disabled={!!processing}
                        style={{ background: "none", border: "1px solid #7A2222", color: "#C54444", fontFamily: "monospace", fontSize: 8, padding: "3px 7px", cursor: "pointer", opacity: processing ? 0.4 : 1 }}>
                        Deactivate
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted, marginBottom: 32 }}>No registry rules defined.</p>
        )}

        {/* Create rule */}
        <form onSubmit={handleCreatePropRule} style={{ display: "grid", gridTemplateColumns: "1fr 110px 120px 120px auto", gap: 12, alignItems: "end", marginBottom: 16 }}>
          <div>
            <SovLabel>Rule Name</SovLabel>
            <SovInput placeholder="Mandatory title search before listing…" value={propForm.ruleName} onChange={e => setPropForm({...propForm, ruleName: e.target.value})} required />
          </div>
          <div>
            <SovLabel>Scope</SovLabel>
            <SovSelect value={propForm.ruleScope} onChange={e => setPropForm({...propForm, ruleScope: e.target.value})}>
              <option value="all">All</option>
              <option value="residential">Residential</option>
              <option value="commercial">Commercial</option>
              <option value="land">Land</option>
              <option value="construction">Construction</option>
            </SovSelect>
          </div>
          <div>
            <SovLabel>Enforcement</SovLabel>
            <SovSelect value={propForm.enforcementLevel} onChange={e => setPropForm({...propForm, enforcementLevel: e.target.value})}>
              <option value="advisory">Advisory</option>
              <option value="standard">Standard</option>
              <option value="mandatory">Mandatory</option>
              <option value="absolute">Absolute</option>
            </SovSelect>
          </div>
          <div>
            <SovLabel>Region</SovLabel>
            <SovInput placeholder="Global" value={propForm.region} onChange={e => setPropForm({...propForm, region: e.target.value})} />
          </div>
          <SovButton type="submit" disabled={!!processing}>{processing === "prop-create" ? "Creating…" : "Create Rule"}</SovButton>
        </form>

        {/* Update rule */}
        <form onSubmit={handleUpdatePropRule} style={{ display: "grid", gridTemplateColumns: "160px 140px 120px auto", gap: 12, alignItems: "end" }}>
          <div>
            <SovLabel>Rule to Update</SovLabel>
            <SovSelect value={propUpdateForm.ruleId} onChange={e => setPropUpdateForm({...propUpdateForm, ruleId: e.target.value})}>
              <option value="">— Select —</option>
              {(propRules ?? []).map(r => <option key={r.id} value={r.id}>{r.ruleName.slice(0, 30)}</option>)}
            </SovSelect>
          </div>
          <div>
            <SovLabel>Enforcement Override</SovLabel>
            <SovSelect value={propUpdateForm.enforcementLevel} onChange={e => setPropUpdateForm({...propUpdateForm, enforcementLevel: e.target.value})}>
              <option value="">— Unchanged —</option>
              <option value="advisory">Advisory</option>
              <option value="standard">Standard</option>
              <option value="mandatory">Mandatory</option>
              <option value="absolute">Absolute</option>
            </SovSelect>
          </div>
          <div>
            <SovLabel>Region Override</SovLabel>
            <SovInput placeholder="Leave blank to keep" value={propUpdateForm.region} onChange={e => setPropUpdateForm({...propUpdateForm, region: e.target.value})} />
          </div>
          <SovButton type="submit" disabled={!!processing || !propUpdateForm.ruleId}>{processing === "prop-update" ? "Updating…" : "Update Rule"}</SovButton>
        </form>

        {/* ══════════════════════════════════════════════════════════════
            X. MARKETPLACE ENGINE
        ══════════════════════════════════════════════════════════════ */}
        <SovDivider />

        <SovLabel>X — Marketplace Engine</SovLabel>
        <SovTitle>Marketplace Policies</SovTitle>
        <SovSub>Control marketplace policies, fee structures, and regional feature activation. Policies govern all LRMC marketplace transactions.</SovSub>

        {/* Policy table */}
        {loading ? (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted }}>Loading…</p>
        ) : mktPolicies?.length > 0 ? (
          <div style={{ borderTop: `1px solid ${C.divider}`, marginBottom: 32 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 80px 80px 120px", gap: "0 12px", padding: "8px 0", borderBottom: `1px solid ${C.divider}` }}>
              {["Policy Name", "Fee Structure", "Region", "Status", "Actions"].map(h => (
                <span key={h} style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.18em", textTransform: "uppercase" }}>{h}</span>
              ))}
            </div>
            {mktPolicies.map(p => {
              const sc = p.status === "active" ? "#5A9E6B" : p.status === "deactivated" ? "#7A2222" : C.muted;
              return (
                <div key={p.id} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 80px 80px 120px", gap: "0 12px", padding: "10px 0", borderBottom: `1px solid ${C.divider}`, alignItems: "center" }}>
                  <span style={{ fontSize: 12, color: C.white + "CC" }}>{p.policyName}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{p.feeStructure}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.gold + "88" }}>{p.region}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: sc }}>{p.status}</span>
                  <div style={{ display: "flex", gap: 6 }}>
                    {p.status !== "active" && (
                      <button onClick={() => handleActivateMktPolicy(p.id)} disabled={!!processing}
                        style={{ background: "none", border: `1px solid ${C.gold}44`, color: C.gold, fontFamily: "monospace", fontSize: 8, padding: "3px 7px", cursor: "pointer", opacity: processing ? 0.4 : 1 }}>
                        Activate
                      </button>
                    )}
                    {p.status === "active" && (
                      <button onClick={() => handleDeactivateMktPolicy(p.id)} disabled={!!processing}
                        style={{ background: "none", border: "1px solid #7A2222", color: "#C54444", fontFamily: "monospace", fontSize: 8, padding: "3px 7px", cursor: "pointer", opacity: processing ? 0.4 : 1 }}>
                        Deactivate
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted, marginBottom: 32 }}>No marketplace policies defined.</p>
        )}

        {/* Create marketplace policy */}
        <form onSubmit={handleCreateMktPolicy} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 100px auto", gap: 12, alignItems: "end", marginBottom: 16 }}>
          <div>
            <SovLabel>Policy Name</SovLabel>
            <SovInput placeholder="Standard Listings Policy…" value={mktForm.policyName} onChange={e => setMktForm({...mktForm, policyName: e.target.value})} required />
          </div>
          <div>
            <SovLabel>Description</SovLabel>
            <SovInput placeholder="Governs all property listings…" value={mktForm.description} onChange={e => setMktForm({...mktForm, description: e.target.value})} required />
          </div>
          <div>
            <SovLabel>Fee Structure</SovLabel>
            <SovInput placeholder="2.5% platform fee + 1% escrow" value={mktForm.feeStructure} onChange={e => setMktForm({...mktForm, feeStructure: e.target.value})} />
          </div>
          <div>
            <SovLabel>Region</SovLabel>
            <SovInput placeholder="Global" value={mktForm.region} onChange={e => setMktForm({...mktForm, region: e.target.value})} />
          </div>
          <SovButton type="submit" disabled={!!processing}>{processing === "mkt-create" ? "Creating…" : "Create Policy"}</SovButton>
        </form>

        {/* Update marketplace policy */}
        <form onSubmit={handleUpdateMktPolicy} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 100px auto", gap: 12, alignItems: "end" }}>
          <div>
            <SovLabel>Policy to Update</SovLabel>
            <SovSelect value={mktUpdateForm.policyId} onChange={e => setMktUpdateForm({...mktUpdateForm, policyId: e.target.value})}>
              <option value="">— Select —</option>
              {(mktPolicies ?? []).map(p => <option key={p.id} value={p.id}>{p.policyName.slice(0, 35)}</option>)}
            </SovSelect>
          </div>
          <div>
            <SovLabel>Fee Structure Override</SovLabel>
            <SovInput placeholder="Leave blank to keep" value={mktUpdateForm.feeStructure} onChange={e => setMktUpdateForm({...mktUpdateForm, feeStructure: e.target.value})} />
          </div>
          <div>
            <SovLabel>Region Override</SovLabel>
            <SovInput placeholder="Leave blank to keep" value={mktUpdateForm.region} onChange={e => setMktUpdateForm({...mktUpdateForm, region: e.target.value})} />
          </div>
          <SovButton type="submit" disabled={!!processing || !mktUpdateForm.policyId}>{processing === "mkt-update" ? "Updating…" : "Update Policy"}</SovButton>
        </form>

        {/* ══════════════════════════════════════════════════════════════
            XI. COMPLIANCE ENGINE
        ══════════════════════════════════════════════════════════════ */}
        <SovDivider />
        <SovLabel>XI — Compliance Engine</SovLabel>
        <SovTitle>Institutional Compliance</SovTitle>
        <SovSub>End-to-end case management across all engines. Every case is audit-logged with source, severity, and resolution trail.</SovSub>

        {/* Compliance heat strip */}
        {compCases && (() => {
          const counts = { low: 0, medium: 0, high: 0, critical: 0 };
          compCases.forEach(c => { if (c.status !== "resolved") counts[c.severity] = (counts[c.severity] || 0) + 1; });
          const total = Object.values(counts).reduce((a, b) => a + b, 0);
          return total > 0 ? (
            <div style={{ display: "flex", gap: 16, marginBottom: 24, padding: "10px 0", borderBottom: `1px solid ${C.divider}` }}>
              {[["critical", "#C54444"], ["high", C.amber], ["medium", C.gold], ["low", C.muted]].map(([sev, col]) => counts[sev] > 0 && (
                <div key={sev} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: col }} />
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: col }}>{counts[sev]} {sev}</span>
                </div>
              ))}
              <span style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, marginLeft: "auto" }}>{total} open</span>
            </div>
          ) : null;
        })()}

        {/* Source filter */}
        <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
          {["all", "treasury", "documents", "marketplace", "youth", "property"].map(f => (
            <button key={f} onClick={() => setCompFilter(f)}
              style={{ background: "none", border: `1px solid ${compFilter === f ? C.gold : C.divider}`, color: compFilter === f ? C.gold : C.muted, fontFamily: "monospace", fontSize: 9, padding: "4px 10px", cursor: "pointer", letterSpacing: "0.1em" }}>
              {f}
            </button>
          ))}
        </div>

        {/* Case table */}
        {loading ? (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted }}>Loading…</p>
        ) : (compCases ?? []).filter(c => compFilter === "all" || c.source === compFilter).length > 0 ? (
          <div style={{ borderTop: `1px solid ${C.divider}`, marginBottom: 32 }}>
            <div style={{ display: "grid", gridTemplateColumns: "60px 100px 80px 80px 1fr 120px", gap: "0 10px", padding: "8px 0", borderBottom: `1px solid ${C.divider}` }}>
              {["ID", "Source", "Severity", "Status", "Summary", "Actions"].map(h => (
                <span key={h} style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.18em", textTransform: "uppercase" }}>{h}</span>
              ))}
            </div>
            {(compCases ?? []).filter(c => compFilter === "all" || c.source === compFilter).map(c => {
              const sevCol = c.severity === "critical" ? "#C54444" : c.severity === "high" ? C.amber : c.severity === "medium" ? C.gold : C.muted;
              const stCol  = c.status === "resolved" ? "#5A9E6B" : c.status === "investigating" ? C.amber : C.white + "99";
              return (
                <div key={c.id} style={{ display: "grid", gridTemplateColumns: "60px 100px 80px 80px 1fr 120px", gap: "0 10px", padding: "10px 0", borderBottom: `1px solid ${C.divider}`, alignItems: "start" }}>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>#{c.id}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.gold + "99" }}>{c.source}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: sevCol }}>{c.severity}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: stCol }}>{c.status}</span>
                  <div>
                    <p style={{ fontSize: 11, color: C.white + "BB" }}>{c.summary}</p>
                    {c.resolutionNotes && <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, marginTop: 2 }}>↳ {c.resolutionNotes.slice(0, 80)}</p>}
                  </div>
                  <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                    {c.status !== "resolved" && (
                      <button onClick={() => { setResolveForm(f => ({ ...f, caseId: String(c.id) })); }}
                        style={{ background: "none", border: `1px solid ${C.gold}33`, color: C.gold, fontFamily: "monospace", fontSize: 8, padding: "3px 6px", cursor: "pointer" }}>
                        Resolve
                      </button>
                    )}
                    <button onClick={() => { setPolicyLinkForm(f => ({ ...f, caseId: String(c.id) })); }}
                      style={{ background: "none", border: `1px solid ${C.muted}44`, color: C.muted, fontFamily: "monospace", fontSize: 8, padding: "3px 6px", cursor: "pointer" }}>
                      Link
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted, marginBottom: 32 }}>No compliance cases{compFilter !== "all" ? ` for source: ${compFilter}` : ""}.</p>
        )}

        {/* Open case */}
        <form onSubmit={handleOpenCase} style={{ display: "grid", gridTemplateColumns: "120px 120px 1fr auto", gap: 12, alignItems: "end", marginBottom: 16 }}>
          <div>
            <SovLabel>Source</SovLabel>
            <SovSelect value={caseForm.source} onChange={e => setCaseForm({...caseForm, source: e.target.value})}>
              {["treasury","documents","marketplace","youth","property"].map(s => <option key={s} value={s}>{s}</option>)}
            </SovSelect>
          </div>
          <div>
            <SovLabel>Severity</SovLabel>
            <SovSelect value={caseForm.severity} onChange={e => setCaseForm({...caseForm, severity: e.target.value})}>
              {["low","medium","high","critical"].map(s => <option key={s} value={s}>{s}</option>)}
            </SovSelect>
          </div>
          <div>
            <SovLabel>Summary</SovLabel>
            <SovInput placeholder="Brief description of the compliance issue…" value={caseForm.summary} onChange={e => setCaseForm({...caseForm, summary: e.target.value})} required />
          </div>
          <SovButton type="submit" disabled={!!processing}>{processing === "comp-open" ? "Opening…" : "Open Case"}</SovButton>
        </form>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 48px" }}>
          <form onSubmit={handleResolveCase} style={{ display: "grid", gridTemplateColumns: "120px 100px 1fr auto", gap: 10, alignItems: "end" }}>
            <div>
              <SovLabel>Case to Resolve</SovLabel>
              <SovSelect value={resolveForm.caseId} onChange={e => setResolveForm({...resolveForm, caseId: e.target.value})}>
                <option value="">— Select —</option>
                {(compCases ?? []).filter(c => c.status !== "resolved").map(c => <option key={c.id} value={c.id}>#{c.id} {c.source}</option>)}
              </SovSelect>
            </div>
            <div>
              <SovLabel>Final Severity</SovLabel>
              <SovSelect value={resolveForm.severity} onChange={e => setResolveForm({...resolveForm, severity: e.target.value})}>
                {["low","medium","high","critical"].map(s => <option key={s} value={s}>{s}</option>)}
              </SovSelect>
            </div>
            <div>
              <SovLabel>Resolution Notes</SovLabel>
              <SovInput placeholder="How was this resolved…" value={resolveForm.resolutionNotes} onChange={e => setResolveForm({...resolveForm, resolutionNotes: e.target.value})} required />
            </div>
            <SovButton type="submit" disabled={!!processing || !resolveForm.caseId}>{processing === "comp-resolve" ? "Resolving…" : "Resolve"}</SovButton>
          </form>
          <form onSubmit={handlePolicyLink} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 10, alignItems: "end" }}>
            <div>
              <SovLabel>Case</SovLabel>
              <SovSelect value={policyLinkForm.caseId} onChange={e => setPolicyLinkForm({...policyLinkForm, caseId: e.target.value})}>
                <option value="">— Select —</option>
                {(compCases ?? []).map(c => <option key={c.id} value={c.id}>#{c.id} {c.source}</option>)}
              </SovSelect>
            </div>
            <div>
              <SovLabel>Link to Policy</SovLabel>
              <SovSelect value={policyLinkForm.policyId} onChange={e => setPolicyLinkForm({...policyLinkForm, policyId: e.target.value})}>
                <option value="">— Select —</option>
                {(policies ?? []).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </SovSelect>
            </div>
            <SovButton type="submit" disabled={!!processing || !policyLinkForm.caseId || !policyLinkForm.policyId}>Link</SovButton>
          </form>
        </div>

        {/* ══════════════════════════════════════════════════════════════
            XII. INSTITUTIONAL COMMUNICATIONS ENGINE
        ══════════════════════════════════════════════════════════════ */}
        <SovDivider />
        <SovLabel>XII — Institutional Communications Engine</SovLabel>
        <SovTitle>Bulletins & Channels</SovTitle>
        <SovSub>Publish internal directives to HQ, Backoffice, Members, or all subsystems. Every bulletin is immutable once live — retraction is logged.</SovSub>

        {/* Channel overview */}
        {channels && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 1, marginBottom: 28 }}>
            {channels.map(ch => (
              <div key={ch.key} style={{ padding: "12px 14px", background: C.panel }}>
                <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: 4 }}>{ch.label}</p>
                <p style={{ fontFamily: "monospace", fontSize: 16, color: ch.activeDirectives > 0 ? C.amber : C.muted + "55" }}>{ch.activeDirectives}</p>
                <p style={{ fontSize: 10, color: C.muted, marginTop: 2 }}>active directive{ch.activeDirectives !== 1 ? "s" : ""}</p>
              </div>
            ))}
          </div>
        )}

        {/* Bulletin list */}
        {loading ? (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted }}>Loading…</p>
        ) : (bulletins ?? []).length > 0 ? (
          <div style={{ borderTop: `1px solid ${C.divider}`, marginBottom: 28 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 80px 70px 80px", gap: "0 12px", padding: "8px 0", borderBottom: `1px solid ${C.divider}` }}>
              {["Title", "Audience", "Status", "Action"].map(h => (
                <span key={h} style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.18em", textTransform: "uppercase" }}>{h}</span>
              ))}
            </div>
            {(bulletins ?? []).map(b => {
              const sc = b.status === "live" ? "#5A9E6B" : b.status === "retracted" ? "#7A2222" : C.muted;
              return (
                <div key={b.id} style={{ display: "grid", gridTemplateColumns: "1fr 80px 70px 80px", gap: "0 12px", padding: "10px 0", borderBottom: `1px solid ${C.divider}`, alignItems: "center" }}>
                  <div>
                    <p style={{ fontSize: 12, color: C.white + "CC" }}>{b.title}</p>
                    <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, marginTop: 2 }}>{b.body.slice(0, 70)}{b.body.length > 70 ? "…" : ""}</p>
                  </div>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.gold + "88" }}>{b.audience}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: sc }}>{b.status}</span>
                  <div>
                    {b.status === "live" && (
                      <button onClick={() => handleRetractBulletin(b.id)} disabled={!!processing}
                        style={{ background: "none", border: "1px solid #7A2222", color: "#C54444", fontFamily: "monospace", fontSize: 8, padding: "3px 8px", cursor: "pointer", opacity: processing ? 0.4 : 1 }}>
                        Retract
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted, marginBottom: 28 }}>No bulletins issued.</p>
        )}

        {/* Publish bulletin */}
        <form onSubmit={handlePublishBulletin} style={{ display: "grid", gridTemplateColumns: "1fr 2fr 100px auto", gap: 12, alignItems: "end" }}>
          <div>
            <SovLabel>Title</SovLabel>
            <SovInput placeholder="Q3 Compliance Directive…" value={bulletinForm.title} onChange={e => setBulletinForm({...bulletinForm, title: e.target.value})} required />
          </div>
          <div>
            <SovLabel>Body</SovLabel>
            <SovInput placeholder="All HQ operators are directed to…" value={bulletinForm.body} onChange={e => setBulletinForm({...bulletinForm, body: e.target.value})} required />
          </div>
          <div>
            <SovLabel>Audience</SovLabel>
            <SovSelect value={bulletinForm.audience} onChange={e => setBulletinForm({...bulletinForm, audience: e.target.value})}>
              {["admin","staff","members","all"].map(a => <option key={a} value={a}>{a}</option>)}
            </SovSelect>
          </div>
          <SovButton type="submit" disabled={!!processing}>{processing === "comms-publish" ? "Publishing…" : "Publish Bulletin"}</SovButton>
        </form>

        {/* ══════════════════════════════════════════════════════════════
            XIII. SOVEREIGN ANALYTICS ENGINE
        ══════════════════════════════════════════════════════════════ */}
        <SovDivider />
        <SovLabel>XIII — Sovereign Analytics Engine</SovLabel>
        <SovTitle>Platform Intelligence</SovTitle>
        <SovSub>High-level institutional signals. Data is live — no caching layer. Founder-only read.</SovSub>

        {/* Alerts */}
        {(analyticsAlerts ?? []).length > 0 && (
          <div style={{ marginBottom: 24 }}>
            {analyticsAlerts.map((a, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", background: a.severity === "high" ? "#C5444411" : a.severity === "medium" ? "#FFB00011" : "#D4AF3711", borderLeft: `2px solid ${a.severity === "high" ? "#C54444" : a.severity === "medium" ? C.amber : C.gold}`, marginBottom: 6 }}>
                <span style={{ fontFamily: "monospace", fontSize: 9, color: a.severity === "high" ? "#C54444" : a.severity === "medium" ? C.amber : C.gold, textTransform: "uppercase", letterSpacing: "0.15em" }}>{a.type}</span>
                <span style={{ fontSize: 11, color: C.white + "AA" }}>{a.message}</span>
              </div>
            ))}
          </div>
        )}

        {/* Overview grid */}
        {analyticsOvr && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 1, marginBottom: 28 }}>
            {[
              ["Members", analyticsOvr.total_members, null],
              ["New (30d)", analyticsOvr.new_members_30d, null],
              ["Treasury In", fmt(analyticsOvr.treasury_inflow), "ok"],
              ["Open Risk", analyticsOvr.open_risk_events, parseInt(analyticsOvr.open_risk_events) > 2 ? "alert" : null],
              ["Compliance", analyticsOvr.open_compliance_cases, parseInt(analyticsOvr.open_compliance_cases) > 4 ? "alert" : null],
              ["Documents", analyticsOvr.total_documents, null],
              ["Active Youth Pgms", analyticsOvr.active_youth_programs, null],
              ["Active Mkt Policies", analyticsOvr.active_mkt_policies, null],
              ["Active Regions", analyticsOvr.active_regions, null],
              ["Treasury Out", fmt(analyticsOvr.treasury_outflow), null],
            ].map(([label, value, sig]) => (
              <div key={label} style={{ padding: "12px 14px", background: C.panel }}>
                <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 4 }}>{label}</p>
                <p style={{ fontFamily: "monospace", fontSize: 18, color: sig === "alert" ? C.amber : sig === "ok" ? "#5A9E6B" : C.white + "CC" }}>{value ?? "—"}</p>
              </div>
            ))}
          </div>
        )}

        {/* Trends table (simple — no charting library) */}
        {(analyticsTrends ?? []).length > 0 && (
          <div style={{ borderTop: `1px solid ${C.divider}`, marginBottom: 28 }}>
            <div style={{ display: "grid", gridTemplateColumns: "80px 1fr 1fr 1fr 80px 80px", gap: "0 10px", padding: "8px 0", borderBottom: `1px solid ${C.divider}` }}>
              {["Period", "Members+", "T/In", "T/Out", "Risk", "Docs"].map(h => (
                <span key={h} style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.15em", textTransform: "uppercase" }}>{h}</span>
              ))}
            </div>
            {analyticsTrends.slice(-6).map((row, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "80px 1fr 1fr 1fr 80px 80px", gap: "0 10px", padding: "8px 0", borderBottom: `1px solid ${C.divider}` }}>
                <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{row.period}</span>
                <span style={{ fontFamily: "monospace", fontSize: 10, color: C.white + "99" }}>{row.new_members}</span>
                <span style={{ fontFamily: "monospace", fontSize: 10, color: "#5A9E6B" }}>{fmt(row.treasury_inflow)}</span>
                <span style={{ fontFamily: "monospace", fontSize: 10, color: "#C54444" }}>{fmt(row.treasury_outflow)}</span>
                <span style={{ fontFamily: "monospace", fontSize: 10, color: parseInt(row.risk_events) > 0 ? C.amber : C.muted }}>{row.risk_events}</span>
                <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{row.documents}</span>
              </div>
            ))}
          </div>
        )}

        {/* Region comparison */}
        {(analyticsReg ?? []).length > 0 && (
          <div style={{ borderTop: `1px solid ${C.divider}`, marginBottom: 28 }}>
            <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.18em", textTransform: "uppercase", padding: "8px 0", borderBottom: `1px solid ${C.divider}` }}>
              Region Comparison
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 60px 80px 80px 80px 80px", gap: "0 10px", padding: "8px 0", borderBottom: `1px solid ${C.divider}` }}>
              {["Region", "Status", "Youth", "Prop. Rules", "Mkt", "Expan."].map(h => (
                <span key={h} style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.15em", textTransform: "uppercase" }}>{h}</span>
              ))}
            </div>
            {analyticsReg.map((r, i) => {
              const sc = r.status === "active" ? "#5A9E6B" : r.status === "deactivated" ? "#7A2222" : C.muted;
              return (
                <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 60px 80px 80px 80px 80px", gap: "0 10px", padding: "8px 0", borderBottom: `1px solid ${C.divider}` }}>
                  <span style={{ fontSize: 11, color: C.white + "BB" }}>{r.region}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 9, color: sc }}>{r.status}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{r.youth_programs}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{r.property_rules}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{r.marketplace_policies}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{r.expansion_plans}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════════
            XIV. FOUNDER ARCHIVE ENGINE
        ══════════════════════════════════════════════════════════════ */}
        <SovDivider />
        <SovLabel>XIV — Founder Archive Engine</SovLabel>
        <SovTitle>Institutional Memory</SovTitle>
        <SovSub>Permanent record of founder decisions, rationale, and linked subsystem actions. The archive is append-only — entries cannot be deleted.</SovSub>

        {/* Archive list */}
        {loading ? (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted }}>Loading…</p>
        ) : (archiveEntries ?? []).length > 0 ? (
          <div style={{ borderTop: `1px solid ${C.divider}`, marginBottom: 28 }}>
            <div style={{ display: "grid", gridTemplateColumns: "100px 1fr 1fr 120px 80px", gap: "0 12px", padding: "8px 0", borderBottom: `1px solid ${C.divider}` }}>
              {["Date", "Title", "Tags", "Engines", "View"].map(h => (
                <span key={h} style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.18em", textTransform: "uppercase" }}>{h}</span>
              ))}
            </div>
            {(archiveEntries ?? []).map(e => {
              let tags = [], engines = [];
              try { tags = JSON.parse(e.tags); } catch (_) {}
              try { engines = JSON.parse(e.linkedEngines); } catch (_) {}
              return (
                <div key={e.id} style={{ display: "grid", gridTemplateColumns: "100px 1fr 1fr 120px 80px", gap: "0 12px", padding: "10px 0", borderBottom: `1px solid ${C.divider}`, alignItems: "center" }}>
                  <span style={{ fontFamily: "monospace", fontSize: 9, color: C.muted }}>{new Date(e.createdAt).toLocaleDateString("en-GB")}</span>
                  <span style={{ fontSize: 12, color: C.white + "CC" }}>{e.title}</span>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {tags.map(t => (
                      <span key={t} style={{ fontFamily: "monospace", fontSize: 8, color: C.gold, border: `1px solid ${C.gold}33`, padding: "1px 5px" }}>{t}</span>
                    ))}
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 4 }}>
                    {engines.map(eng => (
                      <span key={eng} style={{ fontFamily: "monospace", fontSize: 8, color: C.muted, border: `1px solid ${C.divider}`, padding: "1px 5px" }}>{eng}</span>
                    ))}
                  </div>
                  <button onClick={() => handleViewArchiveEntry(e.id)}
                    style={{ background: "none", border: `1px solid ${C.gold}33`, color: C.gold, fontFamily: "monospace", fontSize: 8, padding: "3px 8px", cursor: "pointer" }}>
                    View
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted, marginBottom: 28 }}>No archive entries recorded.</p>
        )}

        {/* Archive detail panel */}
        {archiveDetail && (
          <div style={{ background: C.panel, padding: 20, marginBottom: 24, borderLeft: `2px solid ${C.gold}33` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <p style={{ fontFamily: "Georgia, serif", fontSize: 15, color: C.white }}>{archiveDetail.title}</p>
              <button onClick={() => setArchiveDetail(null)}
                style={{ background: "none", border: "none", color: C.muted, fontSize: 14, cursor: "pointer" }}>✕</button>
            </div>
            <p style={{ fontSize: 12, color: C.white + "99", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{archiveDetail.narrative}</p>
            <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, marginTop: 12 }}>
              {new Date(archiveDetail.createdAt).toLocaleString("en-GB")}
            </p>
          </div>
        )}

        {/* Add entry */}
        <form onSubmit={handleAddArchiveEntry} style={{ marginBottom: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 24px", marginBottom: 12 }}>
            <div>
              <SovLabel>Entry Title</SovLabel>
              <SovInput placeholder="Decision: Treasury Reserve Policy Q3…" value={archiveForm.title} onChange={e => setArchiveForm({...archiveForm, title: e.target.value})} required />
            </div>
            <div>
              <SovLabel>Tags (comma-separated)</SovLabel>
              <SovInput placeholder="Treasury, Policy, Region" value={archiveForm.tags} onChange={e => setArchiveForm({...archiveForm, tags: e.target.value})} />
            </div>
          </div>
          <div style={{ marginBottom: 12 }}>
            <SovLabel>Linked Engines</SovLabel>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {["Treasury", "Risk", "Settlement", "Policy", "R&D", "Regions", "Youth", "Property", "Marketplace", "Compliance", "Comms", "Expansion"].map(eng => (
                <label key={eng} style={{ display: "flex", alignItems: "center", gap: 4, cursor: "pointer" }}>
                  <input type="checkbox" checked={archiveForm.linkedEngines.includes(eng)}
                    onChange={e => setArchiveForm(f => ({ ...f, linkedEngines: e.target.checked ? [...f.linkedEngines, eng] : f.linkedEngines.filter(x => x !== eng) }))}
                    style={{ accentColor: C.gold }} />
                  <span style={{ fontFamily: "monospace", fontSize: 9, color: C.muted }}>{eng}</span>
                </label>
              ))}
            </div>
          </div>
          <div style={{ marginBottom: 12 }}>
            <SovLabel>Narrative</SovLabel>
            <textarea value={archiveForm.narrative} onChange={e => setArchiveForm({...archiveForm, narrative: e.target.value})} required
              placeholder="The decision was taken because…&#10;&#10;Context: …&#10;Rationale: …&#10;Expected outcome: …"
              style={{ width: "100%", minHeight: 100, background: "transparent", border: `1px solid ${C.divider}`, color: C.white, fontFamily: "monospace", fontSize: 11, padding: 10, resize: "vertical", boxSizing: "border-box" }} />
          </div>
          <SovButton type="submit" disabled={!!processing}>{processing === "archive-add" ? "Recording…" : "Record Decision"}</SovButton>
        </form>

        {/* Tag existing entry */}
        <form onSubmit={handleTagArchiveEntry} style={{ display: "grid", gridTemplateColumns: "160px 1fr auto", gap: 12, alignItems: "end" }}>
          <div>
            <SovLabel>Entry to Tag</SovLabel>
            <SovSelect value={archiveTagForm.entryId} onChange={e => setArchiveTagForm({...archiveTagForm, entryId: e.target.value})}>
              <option value="">— Select —</option>
              {(archiveEntries ?? []).map(e => <option key={e.id} value={e.id}>{e.title.slice(0, 40)}</option>)}
            </SovSelect>
          </div>
          <div>
            <SovLabel>Add Tags (comma-separated)</SovLabel>
            <SovInput placeholder="Treasury, Landmark" value={archiveTagForm.tags} onChange={e => setArchiveTagForm({...archiveTagForm, tags: e.target.value})} required />
          </div>
          <SovButton type="submit" disabled={!!processing || !archiveTagForm.entryId}>Add Tags</SovButton>
        </form>

        {/* ══════════════════════════════════════════════════════════════
            XV. GLOBAL EXPANSION ENGINE
        ══════════════════════════════════════════════════════════════ */}
        <SovDivider />
        <SovLabel>XV — Global Expansion Engine</SovLabel>
        <SovTitle>Expansion Strategy</SovTitle>
        <SovSub>Track and govern cross-region rollout strategy. Each plan moves through four sovereign phases: Explore → Prepare → Launch → Scale.</SovSub>

        {/* Phase legend */}
        <div style={{ display: "flex", gap: 20, marginBottom: 20 }}>
          {[["explore", C.muted], ["prepare", C.gold + "88"], ["launch", C.amber], ["scale", "#5A9E6B"]].map(([phase, col]) => (
            <div key={phase} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{ width: 8, height: 2, background: col }} />
              <span style={{ fontFamily: "monospace", fontSize: 9, color: col, textTransform: "uppercase", letterSpacing: "0.1em" }}>{phase}</span>
            </div>
          ))}
        </div>

        {/* Expansion plan table */}
        {loading ? (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted }}>Loading…</p>
        ) : (expansionPlans ?? []).length > 0 ? (
          <div style={{ borderTop: `1px solid ${C.divider}`, marginBottom: 28 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 80px 120px 1fr", gap: "0 12px", padding: "8px 0", borderBottom: `1px solid ${C.divider}` }}>
              {["Region", "Phase", "Target Date", "Notes"].map(h => (
                <span key={h} style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.18em", textTransform: "uppercase" }}>{h}</span>
              ))}
            </div>
            {(expansionPlans ?? []).map(p => {
              const phCol = p.phase === "scale" ? "#5A9E6B" : p.phase === "launch" ? C.amber : p.phase === "prepare" ? C.gold + "88" : C.muted;
              return (
                <div key={p.id} style={{ display: "grid", gridTemplateColumns: "1fr 80px 120px 1fr", gap: "0 12px", padding: "10px 0", borderBottom: `1px solid ${C.divider}`, alignItems: "center" }}>
                  <span style={{ fontSize: 12, color: C.white + "CC" }}>{p.region}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: phCol }}>{p.phase}</span>
                  <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>
                    {p.targetDate ? new Date(p.targetDate).toLocaleDateString("en-GB") : "—"}
                  </span>
                  <span style={{ fontSize: 11, color: C.muted }}>{p.notes?.slice(0, 60) ?? "—"}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted, marginBottom: 28 }}>No expansion plans defined.</p>
        )}

        {/* Create plan */}
        <form onSubmit={handleCreateExpPlan} style={{ display: "grid", gridTemplateColumns: "1fr 110px 1fr 130px auto", gap: 12, alignItems: "end", marginBottom: 16 }}>
          <div>
            <SovLabel>Region</SovLabel>
            <SovInput placeholder="West Africa — Gambia" value={expForm.region} onChange={e => setExpForm({...expForm, region: e.target.value})} required />
          </div>
          <div>
            <SovLabel>Initial Phase</SovLabel>
            <SovSelect value={expForm.initialPhase} onChange={e => setExpForm({...expForm, initialPhase: e.target.value})}>
              {["explore","prepare","launch","scale"].map(p => <option key={p} value={p}>{p}</option>)}
            </SovSelect>
          </div>
          <div>
            <SovLabel>Notes</SovLabel>
            <SovInput placeholder="Pilot agreement in place, regulatory clearance pending…" value={expForm.notes} onChange={e => setExpForm({...expForm, notes: e.target.value})} />
          </div>
          <div>
            <SovLabel>Target Date</SovLabel>
            <SovInput type="date" value={expForm.targetDate} onChange={e => setExpForm({...expForm, targetDate: e.target.value})} />
          </div>
          <SovButton type="submit" disabled={!!processing}>{processing === "exp-create" ? "Creating…" : "Create Plan"}</SovButton>
        </form>

        {/* Advance / rollback phase */}
        <form onSubmit={handleUpdateExpPlan} style={{ display: "grid", gridTemplateColumns: "160px 100px 1fr auto", gap: 12, alignItems: "end", marginBottom: 16 }}>
          <div>
            <SovLabel>Plan</SovLabel>
            <SovSelect value={expUpdateForm.planId} onChange={e => setExpUpdateForm({...expUpdateForm, planId: e.target.value})}>
              <option value="">— Select —</option>
              {(expansionPlans ?? []).map(p => <option key={p.id} value={p.id}>{p.region} ({p.phase})</option>)}
            </SovSelect>
          </div>
          <div>
            <SovLabel>Move to Phase</SovLabel>
            <SovSelect value={expUpdateForm.phase} onChange={e => setExpUpdateForm({...expUpdateForm, phase: e.target.value})}>
              {["explore","prepare","launch","scale"].map(p => <option key={p} value={p}>{p}</option>)}
            </SovSelect>
          </div>
          <div>
            <SovLabel>Reason</SovLabel>
            <SovInput placeholder="Regulatory approval received…" value={expUpdateForm.reason} onChange={e => setExpUpdateForm({...expUpdateForm, reason: e.target.value})} required />
          </div>
          <SovButton type="submit" disabled={!!processing || !expUpdateForm.planId}>{processing === "exp-update" ? "Updating…" : "Update Phase"}</SovButton>
        </form>

        {/* Link to region */}
        <form onSubmit={handleLinkExpRegion} style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: 12, alignItems: "end" }}>
          <div>
            <SovLabel>Expansion Plan</SovLabel>
            <SovSelect value={expLinkForm.planId} onChange={e => setExpLinkForm({...expLinkForm, planId: e.target.value})}>
              <option value="">— Select —</option>
              {(expansionPlans ?? []).map(p => <option key={p.id} value={p.id}>{p.region}</option>)}
            </SovSelect>
          </div>
          <div>
            <SovLabel>Bind to Region</SovLabel>
            <SovSelect value={expLinkForm.regionId} onChange={e => setExpLinkForm({...expLinkForm, regionId: e.target.value})}>
              <option value="">— Select —</option>
              {(regions ?? []).map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
            </SovSelect>
          </div>
          <SovButton type="submit" disabled={!!processing || !expLinkForm.planId || !expLinkForm.regionId}>Bind Region</SovButton>
        </form>

        {/* ── Institutional footer ───────────────────────────────────────── */}
        <div style={{ marginTop: 64, borderTop: `1px solid ${C.divider}`, paddingTop: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.18em", textTransform: "uppercase" }}>
            Founder Command Center · All actions audit-logged · Sovereign authority
          </p>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 5, height: 5, borderRadius: "50%", background: C.gold, opacity: 0.4, animation: "fcc-pulse 2s ease-in-out infinite" }} />
            <span style={{ fontFamily: "monospace", fontSize: 9, color: C.gold + "55", letterSpacing: "0.18em" }}>ACTIVE SESSION</span>
          </div>
        </div>
        <style>{`@keyframes fcc-pulse { 0%,100%{opacity:0.4} 50%{opacity:0.8} }`}</style>

      </main>
    </div>
  );
}
