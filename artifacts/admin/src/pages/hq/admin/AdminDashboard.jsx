import { useNavigate, Link } from "react-router-dom";
import HQWingShell from "../HQWingShell";
import { ADMIN_NAV } from "./_nav";
import { useAuth } from "../../../context/AuthContext";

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

/* ── Static data ─────────────────────────────────────────────────────────── */
const METRICS = [
  { label: "Active Members",   value: "1,284",    trend: "+12 this month",    trendUp: true  },
  { label: "Treasury Balance", value: "GMD 2.4M", trend: "Settled 3 days ago", trendUp: null },
  { label: "Open Compliance",  value: "7",         trend: "2 critical",         trendUp: false },
  { label: "Pending Docs",     value: "34",        trend: "+8 since yesterday", trendUp: false },
];

const WING_TILES = [
  { label: "Member Registry",  sub: "View & manage members",    href: "/hq/admin/members",    accent: "#a78bfa" },
  { label: "Treasury",         sub: "Financial controls",       href: "/hq/admin/treasury",   accent: "#34d399" },
  { label: "Documents",        sub: "Doc review & compliance",  href: "/hq/admin/documents",  accent: "#60a5fa" },
  { label: "Compliance",       sub: "Regulatory oversight",     href: "/hq/admin/compliance", accent: "#f59e0b" },
  { label: "HQ Main",          sub: "Back to headquarters",     href: "/hq/main",             accent: "#D4AF37" },
];

const COMPLIANCE_ALERTS = [
  { id: 1, title: "Unverified host lease — Lot 14, Kololi",  priority: "high",   status: "open",        age: "2d" },
  { id: 2, title: "Suspicious treasury transfer flagged",    priority: "high",   status: "open",        age: "1d" },
  { id: 3, title: "KYC document expired — Member #3871",     priority: "medium", status: "in_progress", age: "4d" },
  { id: 4, title: "Staff access review due — Q3",            priority: "medium", status: "open",        age: "7d" },
  { id: 5, title: "AML check pending — settlement batch 22", priority: "low",    status: "open",        age: "1d" },
];

const PRIORITY_COLOR = { high: C.red, medium: C.amber, low: C.muted };
const STATUS_LABEL   = { open: "Open", in_progress: "In Progress", blocked: "Blocked", done: "Done" };
const STATUS_COLOR   = { open: C.blue, in_progress: C.amber, blocked: C.red, done: C.emerald };

/* ── Sub-components ──────────────────────────────────────────────────────── */

function MetricCard({ label, value, trend, trendUp }) {
  const tc = trendUp === true ? C.emerald : trendUp === false ? C.red : C.muted;
  const arrow = trendUp === true ? "↑ " : trendUp === false ? "↓ " : "· ";
  return (
    <div style={{ padding: "1rem", border: `1px solid ${C.cardBorder}`, background: C.card }}>
      <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 8 }}>
        {label}
      </p>
      <p style={{ fontSize: 22, fontWeight: 600, color: C.text, marginBottom: 6, lineHeight: 1 }}>{value}</p>
      {trend && (
        <p style={{ fontFamily: "monospace", fontSize: 11, color: tc }}>{arrow}{trend}</p>
      )}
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

function AlertRow({ task }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "10px 14px", marginBottom: 6,
      border: `1px solid ${C.cardBorder}`, background: C.card,
    }}>
      <span style={{ fontFamily: "monospace", fontSize: 9, color: PRIORITY_COLOR[task.priority], border: `1px solid ${PRIORITY_COLOR[task.priority]}33`, padding: "2px 6px", flexShrink: 0 }}>
        {task.priority.toUpperCase()}
      </span>
      <span style={{ flex: 1, fontSize: 13, color: C.text }}>{task.title}</span>
      {task.age && <span style={{ fontFamily: "monospace", fontSize: 10, color: C.dim, flexShrink: 0 }}>{task.age}</span>}
      <span style={{ fontFamily: "monospace", fontSize: 9, color: STATUS_COLOR[task.status], border: `1px solid ${STATUS_COLOR[task.status]}33`, padding: "2px 6px", flexShrink: 0 }}>
        {STATUS_LABEL[task.status] ?? task.status}
      </span>
    </div>
  );
}

/* ── Page ────────────────────────────────────────────────────────────────── */
export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isFounder = user?.role === "founder";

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
          {METRICS.map((m) => <MetricCard key={m.label} {...m} />)}
        </div>

        {/* Treasury snapshot */}
        <div style={{ marginBottom: 36 }}>
          <SectionLabel title="Treasury Snapshot" subtitle="Last settlement · 18 Jul 2026" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
            {[
              { label: "Inflows (MTD)",  value: "GMD 640,200", color: C.emerald },
              { label: "Outflows (MTD)", value: "GMD 418,500", color: C.red },
              { label: "Net Position",   value: "GMD 221,700", color: C.amber },
            ].map(s => (
              <div key={s.label} style={{ padding: "1rem", border: `1px solid ${C.cardBorder}`, background: C.card }}>
                <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, marginBottom: 8 }}>{s.label}</p>
                <p style={{ fontSize: 18, fontWeight: 600, color: s.color }}>{s.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Compliance alerts */}
        <div style={{ marginBottom: 36 }}>
          <SectionLabel title="Compliance Alerts" subtitle="Requires executive attention" />
          {COMPLIANCE_ALERTS.map(t => <AlertRow key={t.id} task={t} />)}
        </div>

        {/* Member statistics */}
        <div style={{ marginBottom: 36 }}>
          <SectionLabel title="Member Statistics" subtitle="As of today" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
            {[
              { label: "Full Members",   value: "1,284" },
              { label: "Tenants",        value: "891" },
              { label: "Hosts",          value: "393" },
              { label: "Pending Review", value: "47", accent: true },
            ].map(s => (
              <div key={s.label} style={{ padding: "1rem", border: `1px solid ${C.cardBorder}`, background: C.card, textAlign: "center" }}>
                <p style={{ fontSize: 24, fontWeight: 600, color: s.accent ? C.amber : C.text, marginBottom: 6 }}>{s.value}</p>
                <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{s.label}</p>
              </div>
            ))}
          </div>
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
