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

const kycColor    = { approved: C.emerald, pending: C.amber, rejected: C.red, submitted: C.blue };
const statusColor = { active: C.emerald, pending: C.amber, suspended: C.red, rejected: C.red };

function Badge({ value, map }) {
  const c = (map ?? {})[value] ?? C.muted;
  return <span style={{ fontFamily: "monospace", fontSize: 9, color: c, border: `1px solid ${c}33`, padding: "2px 7px", textTransform: "uppercase" }}>{value ?? "—"}</span>;
}

function ActionBtn({ label, color = C.amber, onClick, disabled }) {
  return (
    <button onClick={onClick} disabled={disabled} style={{
      fontFamily: "monospace", fontSize: 9, color, border: `1px solid ${color}44`,
      background: "none", padding: "3px 9px", cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.4 : 1, letterSpacing: "0.1em", textTransform: "uppercase", marginRight: 4,
    }}>{label}</button>
  );
}

export default function AdminDocuments() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [tab,     setTab]     = useState("pending"); // "pending" | "all"
  const [acting,  setActing]  = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const data = await apiClient("memberships");
      setMembers(data.memberships ?? []);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  const kycReview = async (id, decision) => {
    setActing(id);
    try {
      await apiClient(`admin/memberships/${id}/kyc-review`, { method: "POST", body: JSON.stringify({ decision }) });
      await load();
    } catch (e) { alert(e.message); }
    finally { setActing(null); }
  };

  const displayed = tab === "pending"
    ? members.filter(m => m.kycStatus === "submitted" || m.kycStatus === "pending")
    : members;

  const pendingCount  = members.filter(m => m.kycStatus === "submitted" || m.kycStatus === "pending").length;
  const approvedCount = members.filter(m => m.kycStatus === "approved").length;
  const rejectedCount = members.filter(m => m.kycStatus === "rejected").length;

  return (
    <HQWingShell wingLabel="Admin Area" navItems={ADMIN_NAV}>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>

        {/* Heading */}
        <div style={{ marginBottom: 28 }}>
          <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 6 }}>Admin Area</p>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 600, color: C.text }}>KYC Document Review</h1>
        </div>

        {/* Metrics */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 28 }}>
          {[
            { label: "Total Members",   value: loading ? "…" : members.length,  color: C.text },
            { label: "Awaiting Review", value: loading ? "…" : pendingCount,    color: pendingCount > 0 ? C.amber : C.text },
            { label: "KYC Approved",    value: loading ? "…" : approvedCount,   color: C.emerald },
            { label: "KYC Rejected",    value: loading ? "…" : rejectedCount,   color: rejectedCount > 0 ? C.red : C.text },
          ].map(m => (
            <div key={m.label} style={{ padding: "1rem", border: `1px solid ${C.border}`, background: C.card }}>
              <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 8 }}>{m.label}</p>
              <p style={{ fontSize: 24, fontWeight: 600, color: m.color }}>{m.value}</p>
            </div>
          ))}
        </div>

        {/* Tab bar */}
        <div style={{ display: "flex", gap: 0, marginBottom: 16, borderBottom: `1px solid ${C.divider}` }}>
          {[["pending","Awaiting Review"],["all","All Members"]].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)} style={{
              fontFamily: "monospace", fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase",
              background: "none", border: "none", borderBottom: `2px solid ${tab === key ? C.amber : "transparent"}`,
              color: tab === key ? C.amber : C.muted, padding: "8px 18px", cursor: "pointer", marginBottom: -1,
            }}>{label}</button>
          ))}
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center" }}>
            <button onClick={load} style={{ fontFamily: "monospace", fontSize: 10, background: "none", border: `1px solid ${C.border}`, color: C.muted, padding: "5px 12px", cursor: "pointer" }}>↺</button>
          </div>
        </div>

        {error && <div style={{ padding: "10px 14px", marginBottom: 16, border: `1px solid ${C.red}44`, color: C.red, fontFamily: "monospace", fontSize: 12 }}>Error: {error}</div>}

        {/* Table */}
        <div style={{ border: `1px solid ${C.border}`, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.border}`, background: C.card }}>
                {["ID","Type","Membership Status","KYC Status","Payment","Submitted","Actions"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 14px", fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.12em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={7} style={{ padding: "2rem", textAlign: "center", fontFamily: "monospace", fontSize: 12, color: C.muted }}>Loading…</td></tr>}
              {!loading && displayed.length === 0 && (
                <tr><td colSpan={7} style={{ padding: "2rem", textAlign: "center", fontFamily: "monospace", fontSize: 12, color: C.muted }}>
                  {tab === "pending" ? "No documents awaiting review." : "No members found."}
                </td></tr>
              )}
              {displayed.map(m => (
                <tr key={m.id} style={{ borderBottom: `1px solid ${C.divider}` }}
                  onMouseEnter={e => e.currentTarget.style.background = C.hover}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "10px 14px", fontFamily: "monospace", fontSize: 11, color: C.muted }}>{m.id}</td>
                  <td style={{ padding: "10px 14px", color: C.text, fontSize: 12 }}>{m.membershipType ?? "—"}</td>
                  <td style={{ padding: "10px 14px" }}><Badge value={m.status} map={statusColor} /></td>
                  <td style={{ padding: "10px 14px" }}><Badge value={m.kycStatus} map={kycColor} /></td>
                  <td style={{ padding: "10px 14px" }}><Badge value={m.paymentStatus} map={{ paid: C.emerald, unpaid: C.red }} /></td>
                  <td style={{ padding: "10px 14px", fontFamily: "monospace", fontSize: 11, color: C.dim }}>
                    {m.kycDocumentUrl ? "Uploaded" : "—"}
                  </td>
                  <td style={{ padding: "8px 14px", whiteSpace: "nowrap" }}>
                    {(m.kycStatus === "submitted" || m.kycStatus === "pending") && (
                      <>
                        <ActionBtn label="Approve" color={C.emerald} disabled={acting === m.id} onClick={() => kycReview(m.id, "approve")} />
                        <ActionBtn label="Reject"  color={C.red}     disabled={acting === m.id} onClick={() => kycReview(m.id, "reject")} />
                      </>
                    )}
                    {m.kycStatus === "approved" && <span style={{ fontFamily: "monospace", fontSize: 10, color: C.emerald }}>✓ Approved</span>}
                    {m.kycStatus === "rejected" && <span style={{ fontFamily: "monospace", fontSize: 10, color: C.red }}>✗ Rejected</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p style={{ fontFamily: "monospace", fontSize: 10, color: C.dim, marginTop: 10 }}>{displayed.length} records shown</p>
      </div>
    </HQWingShell>
  );
}
