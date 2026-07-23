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
const payColor = { paid: C.emerald, unpaid: C.red, partial: C.amber };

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

const CHECKLIST = [
  "Identity document uploaded",
  "KYC form submitted",
  "Payment confirmation",
  "Membership type selected",
  "Email verified",
  "Staff review completed",
  "Account activated",
];

export default function BackofficeIntake() {
  const [intakes,  setIntakes]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);
  const [acting,   setActing]   = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const data = await apiClient("memberships");
      const all = data.memberships ?? [];
      // Intake queue = pending status or submitted KYC not yet reviewed
      setIntakes(all.filter(m => m.status === "pending" || m.kycStatus === "submitted"));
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

  const steps = (m) => {
    const done = [];
    if (m.userId)            done.push(0); // registered
    if (m.kycDocumentUrl)    done.push(1); // doc uploaded
    if (m.kycStatus !== "not_submitted") done.push(2); // KYC submitted
    if (m.paymentStatus === "paid") done.push(3);
    if (m.membershipType)    done.push(4);
    return done;
  };

  return (
    <HQWingShell wingLabel="Backoffice" navItems={BACKOFFICE_NAV} mode="backoffice">
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>

        {/* Heading */}
        <div style={{ marginBottom: 28 }}>
          <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: 6 }}>Backoffice</p>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 20, fontWeight: 600, color: C.text }}>Member Intake Queue</h1>
        </div>

        {/* Metrics */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 28 }}>
          {[
            { label: "In Queue",          value: loading ? "…" : intakes.length,                                   color: intakes.length > 0 ? C.amber : C.text },
            { label: "KYC Submitted",     value: loading ? "…" : intakes.filter(m => m.kycStatus === "submitted").length, color: C.blue },
            { label: "Awaiting Payment",  value: loading ? "…" : intakes.filter(m => m.paymentStatus === "unpaid").length, color: C.amber },
            { label: "No Doc Uploaded",   value: loading ? "…" : intakes.filter(m => !m.kycDocumentUrl).length,   color: C.muted },
          ].map(m => (
            <div key={m.label} style={{ padding: "1rem", border: `1px solid ${C.border}`, background: C.card }}>
              <p style={{ fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 8 }}>{m.label}</p>
              <p style={{ fontSize: 24, fontWeight: 600, color: m.color }}>{m.value}</p>
            </div>
          ))}
        </div>

        {error && <div style={{ padding: "10px 14px", marginBottom: 16, border: `1px solid ${C.red}44`, color: C.red, fontFamily: "monospace", fontSize: 12 }}>Error: {error}</div>}

        {/* Queue table */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div>
              <p style={{ fontSize: 13, fontWeight: 600, color: C.text }}>Active Intake Queue</p>
              <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, marginTop: 2 }}>Pending applications awaiting processing</p>
            </div>
            <button onClick={load} style={{ fontFamily: "monospace", fontSize: 10, background: "none", border: `1px solid ${C.border}`, color: C.muted, padding: "6px 12px", cursor: "pointer" }}>↺ Refresh</button>
          </div>

          <div style={{ border: `1px solid ${C.border}`, overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}`, background: C.card }}>
                  {["ID","Type","KYC Status","Payment","Doc","Applied","Actions"].map(h => (
                    <th key={h} style={{ textAlign: "left", padding: "10px 14px", fontFamily: "monospace", fontSize: 9, color: C.muted, letterSpacing: "0.12em", textTransform: "uppercase", whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading && <tr><td colSpan={7} style={{ padding: "2rem", textAlign: "center", fontFamily: "monospace", fontSize: 12, color: C.muted }}>Loading…</td></tr>}
                {!loading && intakes.length === 0 && (
                  <tr><td colSpan={7} style={{ padding: "2rem", textAlign: "center", fontFamily: "monospace", fontSize: 12, color: C.muted }}>Intake queue is clear.</td></tr>
                )}
                {intakes.map(m => (
                  <tr key={m.id} style={{ borderBottom: `1px solid ${C.divider}` }}
                    onMouseEnter={e => e.currentTarget.style.background = C.hover}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <td style={{ padding: "10px 14px", fontFamily: "monospace", fontSize: 11, color: C.muted }}>{m.id}</td>
                    <td style={{ padding: "10px 14px", color: C.text, fontSize: 12 }}>{m.membershipType ?? "—"}</td>
                    <td style={{ padding: "10px 14px" }}><Badge value={m.kycStatus} map={kycColor} /></td>
                    <td style={{ padding: "10px 14px" }}><Badge value={m.paymentStatus} map={payColor} /></td>
                    <td style={{ padding: "10px 14px", fontFamily: "monospace", fontSize: 10, color: m.kycDocumentUrl ? C.emerald : C.red }}>{m.kycDocumentUrl ? "✓" : "✗"}</td>
                    <td style={{ padding: "10px 14px", fontFamily: "monospace", fontSize: 11, color: C.dim }}>{m.createdAt ? new Date(m.createdAt).toLocaleDateString("en-GB") : "—"}</td>
                    <td style={{ padding: "8px 14px", whiteSpace: "nowrap" }}>
                      {m.kycStatus === "submitted" && (
                        <>
                          <ActionBtn label="Approve KYC" color={C.emerald} disabled={acting === m.id} onClick={() => kycReview(m.id, "approve")} />
                          <ActionBtn label="Reject"      color={C.red}     disabled={acting === m.id} onClick={() => kycReview(m.id, "reject")} />
                        </>
                      )}
                      {m.kycStatus !== "submitted" && <span style={{ fontFamily: "monospace", fontSize: 10, color: C.dim }}>Awaiting submission</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Intake process checklist */}
        <div>
          <div style={{ marginBottom: 14 }}>
            <p style={{ fontSize: 13, fontWeight: 600, color: C.text }}>Intake Process</p>
            <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, marginTop: 2 }}>Standard steps for member onboarding</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 8 }}>
            {CHECKLIST.map((step, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 14px", border: `1px solid ${C.border}`, background: C.card }}>
                <div style={{ width: 20, height: 20, borderRadius: "50%", border: `1px solid ${C.blue}44`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <span style={{ fontFamily: "monospace", fontSize: 9, color: C.blue }}>{i + 1}</span>
                </div>
                <p style={{ fontSize: 12, color: C.text }}>{step}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </HQWingShell>
  );
}
