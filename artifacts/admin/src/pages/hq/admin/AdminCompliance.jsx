import { useState, useEffect, useCallback } from "react";
import HQWingShell from "../HQWingShell";
import { ADMIN_NAV } from "./_nav";
import { apiClient } from "../../../shared/utils/apiClient";

const C = {
  card: "rgba(255,255,255,0.03)", border: "rgba(255,255,255,0.07)",
  hover: "rgba(255,255,255,0.06)", text: "#e5e7eb", muted: "#6b7280",
  dim: "#374151", amber: "#fbbf24", emerald: "#34d399", red: "#f87171",
  blue: "#60a5fa", divider: "rgba(255,255,255,0.05)",
};

function fmt(d) { return d ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—"; }
function fmtShort(d) { return d ? new Date(d).toLocaleDateString("en-GB") : "—"; }

const statusColor = { active: C.emerald, pending: C.amber, suspended: C.red, rejected: C.red };
const kycColor    = { approved: C.emerald, pending: C.amber, rejected: C.red, submitted: C.blue };

function Badge({ value, map }) {
  const c = (map ?? {})[value] ?? C.muted;
  return <span style={{ fontFamily: "monospace", fontSize: 9, color: c, border: `1px solid ${c}33`, padding: "2px 7px", textTransform: "uppercase" }}>{value ?? "—"}</span>;
}

export default function AdminCompliance() {
  const [auditLog,  setAuditLog]  = useState([]);
  const [flagged,   setFlagged]   = useState([]);   // suspended + rejected memberships
  const [loading,   setLoading]   = useState(true);
  const [error,     setError]     = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const [logData, memData] = await Promise.all([
        apiClient("backoffice/rbac/audit-log/all"),
        apiClient("memberships"),
      ]);
      setAuditLog((logData.auditLog ?? logData.logs ?? logData.entries ?? []).slice(0, 50));
      const all = memData.memberships ?? [];
      setFlagged(all.filter(m => m.status === "suspended" || m.status === "rejected" || m.kycStatus === "rejected"));
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const suspended = flagged.filter(m => m.status === "suspended").length;
  const rejected  = flagged.filter(m => m.status === "rejected" || m.kycStatus === "rejected").length;

  return (
    <HQWingShell wingLabel="Admin Area" navItems={ADMIN_NAV}>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>

        {/* Heading */}
        <div style={{ marginBottom: 28 }}>
          <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 6 }}>Admin Area</p>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 600, color: C.text }}>Compliance</h1>
        </div>

        {/* Metrics */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 32 }}>
          {[
            { label: "Audit Events",    value: loading ? "…" : auditLog.length, color: C.text },
            { label: "Flagged Members", value: loading ? "…" : flagged.length,  color: flagged.length > 0 ? C.amber : C.text },
            { label: "Suspended",       value: loading ? "…" : suspended,       color: suspended > 0 ? C.red : C.text },
            { label: "KYC Rejected",    value: loading ? "…" : rejected,        color: rejected > 0  ? C.red : C.text },
          ].map(m => (
            <div key={m.label} style={{ padding: "1rem", border: `1px solid ${C.border}`, background: C.card }}>
              <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 8 }}>{m.label}</p>
              <p style={{ fontSize: 24, fontWeight: 600, color: m.color }}>{m.value}</p>
            </div>
          ))}
        </div>

        {error && <div style={{ padding: "10px 14px", marginBottom: 20, border: `1px solid ${C.red}44`, color: C.red, fontFamily: "monospace", fontSize: 12 }}>Error: {error}</div>}

        {/* Flagged members */}
        {flagged.length > 0 && (
          <div style={{ marginBottom: 36 }}>
            <div style={{ marginBottom: 14 }}>
              <p style={{ fontSize: 13, fontWeight: 600, color: C.text }}>Flagged Members</p>
              <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, marginTop: 2 }}>Suspended, rejected, or KYC-failed accounts</p>
            </div>
            <div style={{ border: `1px solid ${C.border}`, overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead>
                  <tr style={{ borderBottom: `1px solid ${C.border}`, background: C.card }}>
                    {["Membership ID","Type","Status","KYC Status","Payment","Flagged Date"].map(h => (
                      <th key={h} style={{ textAlign: "left", padding: "10px 14px", fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.12em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {flagged.map(m => (
                    <tr key={m.id} style={{ borderBottom: `1px solid ${C.divider}` }}>
                      <td style={{ padding: "10px 14px", fontFamily: "monospace", fontSize: 11, color: C.muted }}>{m.id}</td>
                      <td style={{ padding: "10px 14px", color: C.text, fontSize: 12 }}>{m.membershipType ?? "—"}</td>
                      <td style={{ padding: "10px 14px" }}><Badge value={m.status} map={statusColor} /></td>
                      <td style={{ padding: "10px 14px" }}><Badge value={m.kycStatus} map={kycColor} /></td>
                      <td style={{ padding: "10px 14px" }}><Badge value={m.paymentStatus} map={{paid: C.emerald, unpaid: C.red}} /></td>
                      <td style={{ padding: "10px 14px", fontFamily: "monospace", fontSize: 11, color: C.dim }}>{fmtShort(m.kycReviewedAt ?? m.updatedAt ?? m.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* RBAC Audit Log */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, color: C.text }}>RBAC Audit Log</p>
              <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, marginTop: 2 }}>Role & permission change events</p>
            </div>
            <button onClick={load} style={{ fontFamily: "monospace", fontSize: 10, background: "none", border: `1px solid ${C.border}`, color: C.muted, padding: "6px 12px", cursor: "pointer" }}>↺ Refresh</button>
          </div>

          <div style={{ border: `1px solid ${C.border}`, overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}`, background: C.card }}>
                  {["Action","Role","Permission","Actor ID","Target ID","Date"].map(h => (
                    <th key={h} style={{ textAlign: "left", padding: "10px 14px", fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.12em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr><td colSpan={6} style={{ padding: "2rem", textAlign: "center", fontFamily: "monospace", fontSize: 12, color: C.muted }}>Loading…</td></tr>
                )}
                {!loading && auditLog.length === 0 && (
                  <tr><td colSpan={6} style={{ padding: "2rem", textAlign: "center", fontFamily: "monospace", fontSize: 12, color: C.muted }}>No audit events recorded yet.</td></tr>
                )}
                {auditLog.map((e, i) => (
                  <tr key={e.id ?? i} style={{ borderBottom: `1px solid ${C.divider}` }}>
                    <td style={{ padding: "9px 14px", fontFamily: "monospace", fontSize: 10, color: C.amber }}>{e.action ?? "—"}</td>
                    <td style={{ padding: "9px 14px", fontFamily: "monospace", fontSize: 10, color: C.text }}>{e.role ?? "—"}</td>
                    <td style={{ padding: "9px 14px", fontFamily: "monospace", fontSize: 10, color: C.muted }}>{e.permission ?? "—"}</td>
                    <td style={{ padding: "9px 14px", fontFamily: "monospace", fontSize: 10, color: C.dim }}>{e.actor_user_id ?? "—"}</td>
                    <td style={{ padding: "9px 14px", fontFamily: "monospace", fontSize: 10, color: C.dim }}>{e.target_user_id ?? "—"}</td>
                    <td style={{ padding: "9px 14px", fontFamily: "monospace", fontSize: 10, color: C.dim }}>{fmt(e.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </HQWingShell>
  );
}
