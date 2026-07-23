import { useState, useEffect, useCallback } from "react";
import HQWingShell from "../HQWingShell";
import { ADMIN_NAV } from "./_nav";
import { apiClient } from "../../../shared/utils/apiClient";

/* ── Tokens ──────────────────────────────────────────────────────────────── */
const C = {
  card: "rgba(255,255,255,0.03)", border: "rgba(255,255,255,0.07)",
  hover: "rgba(255,255,255,0.06)", text: "#e5e7eb", muted: "#6b7280",
  dim: "#374151", amber: "#fbbf24", emerald: "#34d399", red: "#f87171",
  blue: "#60a5fa", divider: "rgba(255,255,255,0.05)",
};
const statusColor  = { active: C.emerald, pending: C.amber, suspended: C.red, rejected: C.red };
const kycColor     = { approved: C.emerald, pending: C.amber, rejected: C.red, submitted: C.blue };
const payColor     = { paid: C.emerald, unpaid: C.red, partial: C.amber, waived: C.muted };

function Badge({ value, map }) {
  const c = map[value] ?? C.muted;
  return (
    <span style={{ fontFamily: "monospace", fontSize: 9, color: c, border: `1px solid ${c}33`, padding: "2px 7px", letterSpacing: "0.1em", textTransform: "uppercase" }}>
      {value ?? "—"}
    </span>
  );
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

export default function AdminMembers() {
  const [members, setMembers]   = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [search, setSearch]     = useState("");
  const [filter, setFilter]     = useState("all");
  const [acting, setActing]     = useState(null); // id of row being actioned

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const data = await apiClient("memberships");
      setMembers(data.memberships ?? []);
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

  const filtered = members.filter(m => {
    if (filter === "pending")   return m.status === "pending"   || m.kycStatus === "pending";
    if (filter === "suspended") return m.status === "suspended";
    if (filter === "active")    return m.status === "active";
    return true;
  }).filter(m =>
    !search || String(m.id).includes(search) || (m.membershipType ?? "").toLowerCase().includes(search.toLowerCase())
  );

  const total     = members.length;
  const active    = members.filter(m => m.status === "active").length;
  const pending   = members.filter(m => m.status === "pending" || m.kycStatus === "pending").length;
  const suspended = members.filter(m => m.status === "suspended").length;

  const METRICS = [
    { label: "Total Members",   value: loading ? "…" : total,     color: C.text },
    { label: "Active",          value: loading ? "…" : active,    color: C.emerald },
    { label: "Pending Review",  value: loading ? "…" : pending,   color: C.amber },
    { label: "Suspended",       value: loading ? "…" : suspended, color: C.red },
  ];

  return (
    <HQWingShell wingLabel="Admin Area" navItems={ADMIN_NAV}>
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>

        {/* Heading */}
        <div style={{ marginBottom: 28 }}>
          <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 6 }}>Admin Area</p>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 600, color: C.text }}>Member Registry</h1>
        </div>

        {/* Metrics */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 28 }}>
          {METRICS.map(m => (
            <div key={m.label} style={{ padding: "1rem", border: `1px solid ${C.border}`, background: C.card }}>
              <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 8 }}>{m.label}</p>
              <p style={{ fontSize: 24, fontWeight: 600, color: m.color }}>{m.value}</p>
            </div>
          ))}
        </div>

        {/* Controls */}
        <div style={{ display: "flex", gap: 12, marginBottom: 16, alignItems: "center", flexWrap: "wrap" }}>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by ID or type…"
            style={{ flex: 1, minWidth: 180, background: C.card, border: `1px solid ${C.border}`, color: C.text, fontFamily: "monospace", fontSize: 12, padding: "7px 12px", outline: "none" }}
          />
          {["all","active","pending","suspended"].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              fontFamily: "monospace", fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase",
              background: filter === f ? C.amber + "22" : "none",
              border: `1px solid ${filter === f ? C.amber + "66" : C.border}`,
              color: filter === f ? C.amber : C.muted, padding: "6px 14px", cursor: "pointer",
            }}>{f}</button>
          ))}
          <button onClick={load} style={{ fontFamily: "monospace", fontSize: 10, background: "none", border: `1px solid ${C.border}`, color: C.muted, padding: "6px 12px", cursor: "pointer" }}>↺ Refresh</button>
        </div>

        {/* Error */}
        {error && <div style={{ padding: "10px 14px", marginBottom: 16, border: `1px solid ${C.red}44`, color: C.red, fontFamily: "monospace", fontSize: 12 }}>Error: {error}</div>}

        {/* Table */}
        <div style={{ border: `1px solid ${C.border}`, overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ borderBottom: `1px solid ${C.border}`, background: C.card }}>
                {["ID","Type","Status","KYC","Payment","Joined","Actions"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 14px", fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.14em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={7} style={{ padding: "2rem", textAlign: "center", fontFamily: "monospace", fontSize: 12, color: C.muted }}>Loading…</td></tr>
              )}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={7} style={{ padding: "2rem", textAlign: "center", fontFamily: "monospace", fontSize: 12, color: C.muted }}>No members found.</td></tr>
              )}
              {filtered.map(m => (
                <tr key={m.id} style={{ borderBottom: `1px solid ${C.divider}`, transition: "background 0.1s" }}
                  onMouseEnter={e => e.currentTarget.style.background = C.hover}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "10px 14px", fontFamily: "monospace", fontSize: 11, color: C.muted }}>{m.id}</td>
                  <td style={{ padding: "10px 14px", color: C.text, fontSize: 12 }}>{m.membershipType ?? "—"}</td>
                  <td style={{ padding: "10px 14px" }}><Badge value={m.status} map={statusColor} /></td>
                  <td style={{ padding: "10px 14px" }}><Badge value={m.kycStatus} map={kycColor} /></td>
                  <td style={{ padding: "10px 14px" }}><Badge value={m.paymentStatus} map={payColor} /></td>
                  <td style={{ padding: "10px 14px", fontFamily: "monospace", fontSize: 11, color: C.dim }}>{m.createdAt ? new Date(m.createdAt).toLocaleDateString("en-GB") : "—"}</td>
                  <td style={{ padding: "8px 14px", whiteSpace: "nowrap" }}>
                    {m.kycStatus === "submitted" && (
                      <>
                        <ActionBtn label="KYC ✓" color={C.emerald} disabled={acting === m.id} onClick={() => kycReview(m.id, "approve")} />
                        <ActionBtn label="KYC ✗" color={C.red}     disabled={acting === m.id} onClick={() => kycReview(m.id, "reject")} />
                      </>
                    )}
                    {m.status === "active" && (
                      <ActionBtn label="Suspend" color={C.red} disabled={acting === m.id} onClick={() => act(m.id, "suspend")} />
                    )}
                    {m.status === "suspended" && (
                      <ActionBtn label="Reinstate" color={C.emerald} disabled={acting === m.id} onClick={() => act(m.id, "reinstate")} />
                    )}
                    {m.status === "pending" && m.kycStatus === "approved" && (
                      <ActionBtn label="Activate" color={C.blue} disabled={acting === m.id} onClick={() => act(m.id, "activate")} />
                    )}
                    {m.status !== "rejected" && m.status !== "active" && m.status !== "suspended" && m.kycStatus !== "submitted" && m.kycStatus !== "approved" && (
                      <ActionBtn label="Reject" color={C.red} disabled={acting === m.id} onClick={() => act(m.id, "reject")} />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p style={{ fontFamily: "monospace", fontSize: 10, color: C.dim, marginTop: 10 }}>
          {filtered.length} of {members.length} members shown
        </p>
      </div>
    </HQWingShell>
  );
}
