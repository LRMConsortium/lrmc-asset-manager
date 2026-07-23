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

const statusColor = { active: C.emerald, pending: C.amber, suspended: C.red, rejected: C.red };
const kycColor    = { approved: C.emerald, pending: C.amber, rejected: C.red, submitted: C.blue };

function Badge({ value, map }) {
  const c = (map ?? {})[value] ?? C.muted;
  return <span style={{ fontFamily: "monospace", fontSize: 9, color: c, border: `1px solid ${c}33`, padding: "2px 7px", textTransform: "uppercase" }}>{value ?? "—"}</span>;
}

function ActionBtn({ label, color = C.blue, onClick, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      fontFamily: "monospace", fontSize: 9, color, border: `1px solid ${color}44`,
      background: "none", padding: "3px 9px", cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.4 : 1, letterSpacing: "0.1em", textTransform: "uppercase", marginRight: 4,
    }}>{label}</button>
  );
}

export default function BackofficeCases() {
  const [cases,   setCases]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [tab,     setTab]     = useState("open"); // open | all
  const [acting,  setActing]  = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const data = await apiClient("memberships");
      const all = data.memberships ?? [];
      // Cases = suspended, rejected, or KYC-rejected memberships
      setCases(all.filter(m =>
        m.status === "suspended" || m.status === "rejected" || m.kycStatus === "rejected"
      ));
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const act = async (id, endpoint) => {
    setActing(id);
    try { await apiClient(`admin/memberships/${id}/${endpoint}`, { method: "POST" }); await load(); }
    catch (e) { alert(e.message); }
    finally { setActing(null); }
  };

  const kycReview = async (id, decision) => {
    setActing(id);
    try { await apiClient(`admin/memberships/${id}/kyc-review`, { method: "POST", body: JSON.stringify({ decision }) }); await load(); }
    catch (e) { alert(e.message); }
    finally { setActing(null); }
  };

  const suspended = cases.filter(m => m.status === "suspended").length;
  const rejected  = cases.filter(m => m.status === "rejected").length;
  const kycRej    = cases.filter(m => m.kycStatus === "rejected").length;

  const displayed = tab === "open"
    ? cases.filter(m => m.status === "suspended")
    : cases;

  const caseAge = (m) => {
    const d = m.kycReviewedAt ?? m.updatedAt ?? m.createdAt;
    if (!d) return "—";
    const days = Math.floor((Date.now() - new Date(d).getTime()) / 86400000);
    return days === 0 ? "Today" : `${days}d`;
  };

  return (
    <HQWingShell wingLabel="Backoffice" navItems={BACKOFFICE_NAV} mode="backoffice">
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>

        {/* Heading */}
        <div style={{ marginBottom: 28 }}>
          <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 6 }}>Backoffice</p>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 600, color: C.text }}>Case Files</h1>
        </div>

        {/* Metrics */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 28 }}>
          {[
            { label: "Total Cases",    value: loading ? "…" : cases.length,     color: cases.length > 0 ? C.amber : C.text },
            { label: "Suspended",      value: loading ? "…" : suspended,        color: suspended > 0 ? C.red : C.text },
            { label: "Rejected",       value: loading ? "…" : rejected,         color: rejected > 0 ? C.red : C.text },
            { label: "KYC Rejected",   value: loading ? "…" : kycRej,           color: kycRej > 0 ? C.red : C.text },
          ].map(m => (
            <div key={m.label} style={{ padding: "1rem", border: `1px solid ${C.border}`, background: C.card }}>
              <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 8 }}>{m.label}</p>
              <p style={{ fontSize: 24, fontWeight: 600, color: m.color }}>{m.value}</p>
            </div>
          ))}
        </div>

        {/* Tab bar */}
        <div style={{ display: "flex", gap: 0, marginBottom: 16, borderBottom: `1px solid ${C.divider}` }}>
          {[["open","Suspended"], ["all","All Cases"]].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} style={{
              fontFamily: "monospace", fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase",
              background: "none", border: "none", borderBottom: `2px solid ${tab === key ? C.blue : "transparent"}`,
              color: tab === key ? C.blue : C.muted, padding: "8px 18px", cursor: "pointer", marginBottom: -1,
            }}>{label}</button>
          ))}
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center" }}>
            <button onClick={load} style={{ fontFamily: "monospace", fontSize: 10, background: "none", border: `1px solid ${C.border}`, color: C.muted, padding: "5px 12px", cursor: "pointer" }}>↺</button>
          </div>
        </div>

        {error && <div style={{ padding: "10px 14px", marginBottom: 16, border: `1px solid ${C.red}44`, color: C.red, fontFamily: "monospace", fontSize: 12 }}>Error: {error}</div>}

        {/* Cases table */}
        <div style={{ border: `1px solid ${C.border}`, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.border}`, background: C.card }}>
                {["Case ID","Type","Status","KYC","Payment","Age","Actions"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 14px", fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.12em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={7} style={{ padding: "2rem", textAlign: "center", fontFamily: "monospace", fontSize: 12, color: C.muted }}>Loading…</td></tr>}
              {!loading && displayed.length === 0 && (
                <tr><td colSpan={7} style={{ padding: "2rem", textAlign: "center", fontFamily: "monospace", fontSize: 12, color: C.muted }}>No open cases.</td></tr>
              )}
              {displayed.map(m => (
                <tr key={m.id} style={{ borderBottom: `1px solid ${C.divider}` }}
                  onMouseEnter={e => e.currentTarget.style.background = C.hover}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "10px 14px", fontFamily: "monospace", fontSize: 11, color: C.muted }}>CASE-{m.id}</td>
                  <td style={{ padding: "10px 14px", color: C.text, fontSize: 12 }}>{m.membershipType ?? "—"}</td>
                  <td style={{ padding: "10px 14px" }}><Badge value={m.status} map={statusColor} /></td>
                  <td style={{ padding: "10px 14px" }}><Badge value={m.kycStatus} map={kycColor} /></td>
                  <td style={{ padding: "10px 14px" }}><Badge value={m.paymentStatus} map={{ paid: C.emerald, unpaid: C.red }} /></td>
                  <td style={{ padding: "10px 14px", fontFamily: "monospace", fontSize: 11, color: C.dim }}>{caseAge(m)}</td>
                  <td style={{ padding: "8px 14px", whiteSpace: "nowrap" }}>
                    {m.status === "suspended" && (
                      <ActionBtn label="Reinstate" color={C.emerald} disabled={acting === m.id} onClick={() => act(m.id, "reinstate")} />
                    )}
                    {m.kycStatus === "rejected" && m.status !== "active" && (
                      <ActionBtn label="Re-review" color={C.blue} disabled={acting === m.id} onClick={() => kycReview(m.id, "approve")} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ fontFamily: "monospace", fontSize: 10, color: C.dim, marginTop: 10 }}>{displayed.length} cases shown</p>
      </div>
    </HQWingShell>
  );
}
