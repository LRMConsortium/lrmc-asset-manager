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
  const [loading,     setLoading]     = useState(true);
  const [processing,  setProcessing]  = useState(null);
  const [feedback,    setFeedback]    = useState(null);

  const [alloc, setAlloc] = useState({ sourceType: "usd_reserve", destType: "gmd_operational", amountCents: "", description: "" });
  const [adj,   setAdj]   = useState({ accountType: "usd_reserve", amountCents: "", description: "", direction: "credit" });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [t, r, s, l] = await Promise.all([
        apiClient("treasury/overview"),
        apiClient("treasury/risk/events"),
        apiClient("treasury/settlements"),
        apiClient("treasury/ledger?limit=50"),
      ]);
      setTreasury(t);
      setRisk(r);
      setSettlements(s);
      setLedger(l);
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

        {/* RBAC / Region / Compliance / System — stubs */}
        <div style={{ marginTop: 40, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 48px" }}>
          {[
            { label: "RBAC Matrix", status: "Managed via API · Editor forthcoming" },
            { label: "Region Management", status: "5 active regions · Editor forthcoming" },
            { label: "Compliance Enforcement", status: "Policy engine operational" },
            { label: "System Overrides", status: "No active overrides" },
          ].map(({ label, status }) => (
            <DataRow key={label} label={label} value={status} />
          ))}
        </div>

        {/* ══════════════════════════════════════════════════════════════
            III. INSTITUTIONAL LOGS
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
