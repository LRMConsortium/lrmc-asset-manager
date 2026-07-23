import { useState, useEffect, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import HQWingShell from "../HQWingShell";
import { ADMIN_NAV } from "./_nav";
import { useAuth } from "../../../context/AuthContext";
import { apiClient } from "../../../shared/utils/apiClient";

/* ── Design tokens ───────────────────────────────────────────────────────── */
const C = {
  card:        "rgba(255,255,255,0.03)",
  cardBorder:  "rgba(255,255,255,0.07)",
  cardHover:   "rgba(255,255,255,0.06)",
  text:        "#e5e7eb",
  muted:       "#6b7280",
  dim:         "#374151",
  amber:       "#fbbf24",
  emerald:     "#34d399",
  red:         "#f87171",
  blue:        "#60a5fa",
  divider:     "rgba(255,255,255,0.05)",
};

const WING_TILES = [
  { label: "Member Registry",  sub: "View & manage members",    href: "/hq/admin/members",    accent: "#a78bfa" },
  { label: "Treasury",         sub: "Financial controls",       href: "/hq/admin/treasury",   accent: "#34d399" },
  { label: "Documents",        sub: "Doc review & compliance",  href: "/hq/admin/documents",  accent: "#60a5fa" },
  { label: "Compliance",       sub: "Regulatory oversight",     href: "/hq/admin/compliance", accent: "#f59e0b" },
  { label: "Ususu Mobility",   sub: "Rides & driver management", href: "/hq/admin/mobility",  accent: "#34d399" },
  { label: "HQ Main",          sub: "Back to headquarters",     href: "/hq/main",             accent: "#D4AF37" },
];

/* ── Sub-components ──────────────────────────────────────────────────────── */
function MetricCard({ label, value, trend, trendUp, loading }) {
  const tc = trendUp === true ? C.emerald : trendUp === false ? C.red : C.muted;
  const arrow = trendUp === true ? "↑ " : trendUp === false ? "↓ " : "· ";
  return (
    <div style={{ padding: "1rem", border: `1px solid ${C.cardBorder}`, background: C.card }}>
      <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 8 }}>{label}</p>
      <p style={{ fontSize: 22, fontWeight: 600, color: C.text, marginBottom: 6, lineHeight: 1 }}>
        {loading ? <span style={{ color: C.dim }}>…</span> : value}
      </p>
      {trend && <p style={{ fontFamily: "monospace", fontSize: 11, color: tc }}>{arrow}{trend}</p>}
    </div>
  );
}

function SectionLabel({ title, subtitle }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <p style={{ fontSize: 13, fontWeight: 600, color: C.text }}>{title}</p>
      {subtitle && <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, marginTop: 2 }}>{subtitle}</p>}
    </div>
  );
}

function fmt(cents) {
  if (!cents && cents !== 0) return "—";
  const gmd = (cents / 100).toLocaleString("en-GB", { maximumFractionDigits: 0 });
  return `GMD ${gmd}`;
}

/* ── Page ────────────────────────────────────────────────────────────────── */
export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const isFounder = user?.role === "founder";

  const [dash,    setDash]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const data = await apiClient("dashboard/admin");
      setDash(data);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const ts = dash?.treasurySummary;

  const METRICS = [
    {
      label:   "Active Members",
      value:   dash ? dash.totalMembers.toLocaleString() : "…",
      trend:   dash ? `${dash.pendingMemberships} pending` : null,
      trendUp: dash ? dash.pendingMemberships === 0 : null,
    },
    {
      label:   "Treasury (USD Reserve)",
      value:   ts ? `$${(ts.totalUsdReservesCents / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}` : "…",
      trend:   ts ? `${Math.round((ts.reserveRatio ?? 0) * 100)}% reserve ratio` : null,
      trendUp: null,
    },
    {
      label:   "Open Risk Events",
      value:   dash ? String(dash.openRiskEvents) : "…",
      trend:   dash?.openRiskEvents > 0 ? "Requires attention" : "All clear",
      trendUp: dash ? dash.openRiskEvents === 0 : null,
    },
    {
      label:   "Open Tickets",
      value:   dash ? String(dash.openTickets) : "…",
      trend:   dash?.pendingMemberships > 0 ? `${dash.pendingMemberships} pending review` : null,
      trendUp: dash ? dash.openTickets === 0 : null,
    },
  ];

  const riskEvents = dash?.treasurySummary?.recentTransactions?.slice(0, 5) ?? [];

  return (
    <HQWingShell wingLabel="Admin Area" navItems={ADMIN_NAV}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>

        {/* Page heading */}
        <div style={{ marginBottom: 32 }}>
          <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 6 }}>
            Executive Overview
          </p>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 600, color: C.text }}>
            Admin Dashboard
          </h1>
        </div>

        {error && (
          <div style={{ padding: "10px 14px", marginBottom: 20, border: `1px solid ${C.red}44`, color: C.red, fontFamily: "monospace", fontSize: 12, display: "flex", justifyContent: "space-between" }}>
            <span>Error loading dashboard: {error}</span>
            <button onClick={load} style={{ background: "none", border: "none", color: C.amber, cursor: "pointer", fontFamily: "monospace", fontSize: 11 }}>Retry</button>
          </div>
        )}

        {/* Quick navigate tiles */}
        <div style={{ marginBottom: 36 }}>
          <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.18em", textTransform: "uppercase", marginBottom: 12 }}>
            Quick Navigate
          </p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10 }}>
            {WING_TILES.map((t) => (
              <button
                key={t.label}
                onClick={() => navigate(t.href)}
                style={{
                  textAlign: "left", padding: "14px 14px 12px",
                  border: `1px solid ${C.cardBorder}`, background: C.card,
                  cursor: "pointer", transition: "background 0.15s, border-color 0.15s",
                }}
                onMouseEnter={e => { e.currentTarget.style.background = C.cardHover; e.currentTarget.style.borderColor = "rgba(255,255,255,0.14)"; }}
                onMouseLeave={e => { e.currentTarget.style.background = C.card;      e.currentTarget.style.borderColor = C.cardBorder; }}
              >
                <div style={{ width: 6, height: 6, borderRadius: "50%", background: t.accent, marginBottom: 10 }} />
                <p style={{ fontSize: 12, fontWeight: 500, color: C.text, marginBottom: 4, lineHeight: 1.3 }}>{t.label}</p>
                <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, lineHeight: 1.4 }}>{t.sub}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Metrics */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 36 }}>
          {METRICS.map((m) => <MetricCard key={m.label} {...m} loading={loading} />)}
        </div>

        {/* Treasury snapshot */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <SectionLabel title="Treasury Snapshot" subtitle={ts?.latestRate ? `Rate: 1 USD = ${ts.latestRate.usdToGmd} GMD` : "Live data"} />
            <button onClick={load} style={{ fontFamily: "monospace", fontSize: 10, background: "none", border: `1px solid ${C.cardBorder}`, color: C.muted, padding: "5px 12px", cursor: "pointer" }}>↺</button>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
            {[
              { label: "USD Reserve",          value: ts ? `$${(ts.totalUsdReservesCents / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}` : "…", color: C.emerald },
              { label: "GMD Operational",      value: ts ? fmt(ts.totalGmdOperationalCents) : "…",                                                              color: C.blue },
              { label: "Pending Settlements",  value: ts ? fmt(ts.pendingSettlementsCents) : "…",                                                              color: ts?.pendingSettlementsCents > 0 ? C.amber : C.text },
            ].map(s => (
              <div key={s.label} style={{ padding: "1rem", border: `1px solid ${C.cardBorder}`, background: C.card }}>
                <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, marginBottom: 8 }}>{s.label}</p>
                <p style={{ fontSize: 18, fontWeight: 600, color: loading ? C.dim : s.color }}>{loading ? "…" : s.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Platform counts */}
        <div style={{ marginBottom: 36 }}>
          <SectionLabel title="Platform Overview" subtitle="Live counts across all domains" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
            {[
              { label: "Members",      value: dash?.totalMembers        },
              { label: "Drivers",      value: dash?.totalDrivers        },
              { label: "Active Rides", value: dash?.activeRides         },
              { label: "Listings",     value: dash?.totalLandListings   },
              { label: "Construction", value: dash?.totalConstructionProjects },
              { label: "Marketplace",  value: dash?.totalMarketplaceListings  },
              { label: "Youth Records",value: dash?.totalYouthRecords   },
              { label: "Leads",        value: dash?.totalProspectLeads  },
            ].map(s => (
              <div key={s.label} style={{ padding: "12px 14px", border: `1px solid ${C.cardBorder}`, background: C.card, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{s.label}</p>
                <p style={{ fontSize: 16, fontWeight: 600, color: C.text }}>{loading ? "…" : (s.value ?? 0).toLocaleString()}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent transactions */}
        <div style={{ marginBottom: 36 }}>
          <SectionLabel title="Recent Treasury Activity" subtitle="Last 5 transactions" />
          {loading ? (
            <p style={{ fontFamily: "monospace", fontSize: 12, color: C.muted }}>Loading…</p>
          ) : riskEvents.length === 0 ? (
            <p style={{ fontFamily: "monospace", fontSize: 12, color: C.muted }}>No transactions recorded yet.</p>
          ) : (
            riskEvents.map((t, i) => (
              <div key={t.id ?? i} style={{
                display: "flex", alignItems: "center", gap: 12,
                padding: "10px 14px", marginBottom: 6,
                border: `1px solid ${C.cardBorder}`, background: C.card,
              }}>
                <span style={{ fontFamily: "monospace", fontSize: 9, color: t.type === "deposit" ? C.emerald : C.amber, border: `1px solid ${t.type === "deposit" ? C.emerald : C.amber}33`, padding: "2px 6px", flexShrink: 0, textTransform: "uppercase" }}>
                  {t.type}
                </span>
                <span style={{ flex: 1, fontSize: 13, color: C.text }}>{t.description}</span>
                <span style={{ fontFamily: "monospace", fontSize: 11, color: C.dim, flexShrink: 0 }}>
                  {fmt(t.amountCents)}
                </span>
              </div>
            ))
          )}
        </div>

        {/* Founder access point */}
        {isFounder && (
          <Link
            to="/hq/founder"
            style={{ position: "fixed", bottom: 24, right: 28, opacity: 0.18, color: "#D4AF37", fontSize: 22, lineHeight: 1, textDecoration: "none", userSelect: "none" }}
          >
            ⬡
          </Link>
        )}
      </div>
    </HQWingShell>
  );
}
