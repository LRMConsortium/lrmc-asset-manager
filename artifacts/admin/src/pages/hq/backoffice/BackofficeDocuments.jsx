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

const kycColor = { approved: C.emerald, pending: C.amber, rejected: C.red, submitted: C.blue };
const statusColor = { active: C.emerald, pending: C.amber, suspended: C.red, rejected: C.red };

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

const TABS = [
  { key: "pending",   label: "Awaiting Review" },
  { key: "submitted", label: "KYC Submitted" },
  { key: "approved",  label: "Approved" },
  { key: "rejected",  label: "Rejected" },
  { key: "all",       label: "All" },
];

export default function BackofficeDocuments() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [tab,     setTab]     = useState("pending");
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

  const displayed = tab === "all" ? members : members.filter(m => {
    if (tab === "pending")   return m.kycStatus === "pending";
    if (tab === "submitted") return m.kycStatus === "submitted";
    if (tab === "approved")  return m.kycStatus === "approved";
    if (tab === "rejected")  return m.kycStatus === "rejected";
    return true;
  });

  const counts = {
    pending:   members.filter(m => m.kycStatus === "pending").length,
    submitted: members.filter(m => m.kycStatus === "submitted").length,
    approved:  members.filter(m => m.kycStatus === "approved").length,
    rejected:  members.filter(m => m.kycStatus === "rejected").length,
  };

  return (
    <HQWingShell wingLabel="Back Office" navItems={BACKOFFICE_NAV} mode="backoffice">
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>

        {/* Heading */}
        <div style={{ marginBottom: 28 }}>
          <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 6 }}>Backoffice</p>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 600, color: C.text }}>Document Review</h1>
        </div>

        {/* Metrics */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 28 }}>
          {[
            { label: "KYC Pending",    value: loading ? "…" : counts.pending,   color: counts.pending > 0 ? C.amber : C.text },
            { label: "KYC Submitted",  value: loading ? "…" : counts.submitted, color: counts.submitted > 0 ? C.blue : C.text },
            { label: "KYC Approved",   value: loading ? "…" : counts.approved,  color: C.emerald },
            { label: "KYC Rejected",   value: loading ? "…" : counts.rejected,  color: counts.rejected > 0 ? C.red : C.text },
          ].map(m => (
            <div key={m.label} style={{ padding: "1rem", border: `1px solid ${C.border}`, background: C.card }}>
              <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 8 }}>{m.label}</p>
              <p style={{ fontSize: 24, fontWeight: 600, color: m.color }}>{m.value}</p>
            </div>
          ))}
        </div>

        {/* Tab bar */}
        <div style={{ display: "flex", gap: 0, marginBottom: 16, borderBottom: `1px solid ${C.divider}` }}>
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)} style={{
              fontFamily: "monospace", fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase",
              background: "none", border: "none", borderBottom: `2px solid ${tab === t.key ? C.blue : "transparent"}`,
              color: tab === t.key ? C.blue : C.muted, padding: "8px 16px", cursor: "pointer", marginBottom: -1,
            }}>
              {t.label}
              {t.key !== "all" && counts[t.key] > 0 && (
                <span style={{ marginLeft: 6, fontSize: 9, background: t.key === "submitted" ? C.blue + "33" : t.key === "rejected" ? C.red + "33" : C.amber + "33", color: t.key === "submitted" ? C.blue : t.key === "rejected" ? C.red : C.amber, padding: "1px 5px", borderRadius: 2 }}>
                  {counts[t.key]}
                </span>
              )}
            </button>
          ))}
          <div style={{ marginLeft: "auto", display: "flex", alignItems: "center" }}>
            <button onClick={load} style={{ fontFamily: "monospace", fontSize: 10, background: "none", border: `1px solid ${C.border}`, color: C.muted, padding: "5px 12px", cursor: "pointer" }}>↺</button>
          </div>
        </div>

        {error && <div style={{ padding: "10px 14px", marginBottom: 16, border: `1px solid ${C.red}44`, color: C.red, fontFamily: "monospace", fontSize: 12 }}>Error: {error}</div>}

        {/* Table */}
        <div style={{ border: `1px solid ${C.border}`, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.border}`, background: C.card }}>
                {["ID","Type","Status","KYC","Payment","Doc Uploaded","Actions"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 14px", fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.12em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && <tr><td colSpan={7} style={{ padding: "2rem", textAlign: "center", fontFamily: "monospace", fontSize: 12, color: C.muted }}>Loading…</td></tr>}
              {!loading && displayed.length === 0 && (
                <tr><td colSpan={7} style={{ padding: "2rem", textAlign: "center", fontFamily: "monospace", fontSize: 12, color: C.muted }}>No documents in this category.</td></tr>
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
                  <td style={{ padding: "10px 14px", fontFamily: "monospace", fontSize: 11, color: m.kycDocumentUrl ? C.emerald : C.dim }}>
                    {m.kycDocumentUrl ? "✓ Uploaded" : "Not uploaded"}
                  </td>
                  <td style={{ padding: "8px 14px", whiteSpace: "nowrap" }}>
                    {m.kycStatus === "submitted" && (
                      <>
                        <ActionBtn label="Approve" color={C.emerald} disabled={acting === m.id} onClick={() => kycReview(m.id, "approve")} />
                        <ActionBtn label="Reject"  color={C.red}     disabled={acting === m.id} onClick={() => kycReview(m.id, "reject")} />
                      </>
                    )}
                    {m.kycStatus === "approved" && <span style={{ fontFamily: "monospace", fontSize: 10, color: C.emerald }}>✓ Processed</span>}
                    {m.kycStatus === "rejected" && <span style={{ fontFamily: "monospace", fontSize: 10, color: C.red }}>✗ Rejected</span>}
                    {(m.kycStatus === "pending" || !m.kycStatus) && <span style={{ fontFamily: "monospace", fontSize: 10, color: C.dim }}>Awaiting submission</span>}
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
