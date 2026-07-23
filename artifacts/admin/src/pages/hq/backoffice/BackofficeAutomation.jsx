import { useState, useEffect, useCallback } from "react";
import HQWingShell from "../HQWingShell";
import { BACKOFFICE_NAV } from "./_nav";
import { apiClient } from "../../../shared/utils/apiClient";

const C = {
  card: "rgba(255,255,255,0.03)", border: "rgba(148,163,184,0.08)",
  hover: "rgba(255,255,255,0.05)", text: "#e2e8f0", muted: "#64748b",
  dim: "#334155", amber: "#fbbf24", emerald: "#34d399", red: "#f87171",
  blue: "#60a5fa", divider: "rgba(148,163,184,0.06)",
};

const ROUTING_RULES = [
  { trigger: "KYC submitted",         route: "Intake → Document Review",     assignee: "Backoffice Staff" },
  { trigger: "KYC approved",          route: "Document Review → Activation", assignee: "Admin" },
  { trigger: "KYC rejected",          route: "Document Review → Case Files", assignee: "Backoffice Staff" },
  { trigger: "Membership suspended",  route: "Active → Case Files",          assignee: "Backoffice Staff" },
  { trigger: "Payment confirmed",     route: "Pending → Intake Queue",       assignee: "Auto" },
];

export default function BackofficeAutomation() {
  const [auditLog, setAuditLog]   = useState([]);
  const [loading,  setLoading]    = useState(true);
  const [error,    setError]      = useState(null);
  const [triggers, setTriggers]   = useState({
    kyc_submitted:  true,
    kyc_approved:   true,
    kyc_rejected:   true,
    member_suspend: true,
    payment_done:   false,
  });

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const data = await apiClient("backoffice/rbac/audit-log/all");
      const log = data.auditLog ?? data.logs ?? data.entries ?? [];
      setAuditLog(log.slice(0, 20));
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggle = (key) => setTriggers(t => ({ ...t, [key]: !t[key] }));

  const TRIGGER_CARDS = [
    { key: "kyc_submitted",  label: "KYC Submitted",        desc: "Auto-route to document review queue" },
    { key: "kyc_approved",   label: "KYC Approved",         desc: "Auto-activate pending membership" },
    { key: "kyc_rejected",   label: "KYC Rejected",         desc: "Auto-open case file and notify staff" },
    { key: "member_suspend", label: "Member Suspended",     desc: "Auto-create case and alert admin" },
    { key: "payment_done",   label: "Payment Confirmed",    desc: "Auto-advance to intake queue" },
  ];

  const fmt = (d) => d ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";

  return (
    <HQWingShell wingLabel="Backoffice" navItems={BACKOFFICE_NAV} mode="backoffice">
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>

        {/* Heading */}
        <div style={{ marginBottom: 28 }}>
          <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 6 }}>Backoffice</p>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 600, color: C.text }}>Workflow Automation</h1>
        </div>

        {/* Metrics */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 32 }}>
          {[
            { label: "Active Triggers",  value: Object.values(triggers).filter(Boolean).length, color: C.emerald },
            { label: "Routing Rules",    value: ROUTING_RULES.length,                            color: C.text },
            { label: "Audit Events",     value: loading ? "…" : auditLog.length,                 color: C.text },
            { label: "Auto-routed (24h)",value: loading ? "…" : auditLog.filter(e => {
                const d = new Date(e.created_at);
                return Date.now() - d.getTime() < 86400000;
              }).length, color: C.blue },
          ].map(m => (
            <div key={m.label} style={{ padding: "1rem", border: `1px solid ${C.border}`, background: C.card }}>
              <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 8 }}>{m.label}</p>
              <p style={{ fontSize: 24, fontWeight: 600, color: m.color }}>{m.value}</p>
            </div>
          ))}
        </div>

        {error && <div style={{ padding: "10px 14px", marginBottom: 16, border: `1px solid ${C.red}44`, color: C.red, fontFamily: "monospace", fontSize: 12 }}>Error: {error}</div>}

        {/* Workflow triggers */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ marginBottom: 14 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: C.text }}>Workflow Triggers</p>
            <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, marginTop: 2 }}>Toggle automated workflows on or off</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 10 }}>
            {TRIGGER_CARDS.map(t => (
              <div key={t.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 16px", border: `1px solid ${triggers[t.key] ? C.blue + "33" : C.border}`, background: triggers[t.key] ? "rgba(96,165,250,0.04)" : C.card }}>
                <div>
                  <p style={{ fontSize: 13, color: C.text, marginBottom: 3 }}>{t.label}</p>
                  <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted }}>{t.desc}</p>
                </div>
                <button onClick={() => toggle(t.key)} style={{
                  fontFamily: "monospace", fontSize: 9, letterSpacing: "0.1em",
                  border: `1px solid ${triggers[t.key] ? C.blue + "66" : C.border}`,
                  background: triggers[t.key] ? C.blue + "22" : "none",
                  color: triggers[t.key] ? C.blue : C.muted,
                  padding: "4px 12px", cursor: "pointer", flexShrink: 0,
                }}>{triggers[t.key] ? "ON" : "OFF"}</button>
              </div>
            ))}
          </div>
        </div>

        {/* Routing rules */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ marginBottom: 14 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: C.text }}>Auto-Routing Rules</p>
            <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, marginTop: 2 }}>How events are routed to queues and staff</p>
          </div>
          <div style={{ border: `1px solid ${C.border}` }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}`, background: C.card }}>
                  {["Trigger","Route","Assignee"].map(h => (
                    <th key={h} style={{ textAlign: "left", padding: "10px 14px", fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.12em", textTransform: "uppercase" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {ROUTING_RULES.map((r, i) => (
                  <tr key={i} style={{ borderBottom: `1px solid ${C.divider}` }}>
                    <td style={{ padding: "10px 14px", color: C.amber, fontFamily: "monospace", fontSize: 11 }}>{r.trigger}</td>
                    <td style={{ padding: "10px 14px", color: C.text, fontSize: 12 }}>{r.route}</td>
                    <td style={{ padding: "10px 14px", color: C.muted, fontFamily: "monospace", fontSize: 11 }}>{r.assignee}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* RBAC activity log */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, color: C.text }}>Recent Activity Log</p>
              <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, marginTop: 2 }}>System & RBAC events (last 20)</p>
            </div>
            <button onClick={load} style={{ fontFamily: "monospace", fontSize: 10, background: "none", border: `1px solid ${C.border}`, color: C.muted, padding: "6px 12px", cursor: "pointer" }}>↺ Refresh</button>
          </div>
          <div style={{ border: `1px solid ${C.border}` }}>
            {loading && <p style={{ padding: "2rem", textAlign: "center", fontFamily: "monospace", fontSize: 12, color: C.muted }}>Loading…</p>}
            {!loading && auditLog.length === 0 && <p style={{ padding: "2rem", textAlign: "center", fontFamily: "monospace", fontSize: 12, color: C.muted }}>No activity recorded yet.</p>}
            {auditLog.map((e, i) => (
              <div key={e.id ?? i} style={{ display: "flex", gap: 16, alignItems: "center", padding: "10px 14px", borderBottom: `1px solid ${C.divider}` }}>
                <span style={{ fontFamily: "monospace", fontSize: 10, color: C.blue, minWidth: 160 }}>{e.action ?? "—"}</span>
                <span style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, flex: 1 }}>{e.role ?? "—"} · {e.permission ?? "—"}</span>
                <span style={{ fontFamily: "monospace", fontSize: 10, color: C.dim, flexShrink: 0 }}>{fmt(e.created_at)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </HQWingShell>
  );
}
