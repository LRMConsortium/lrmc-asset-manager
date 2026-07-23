/**
 * Founder Cleanup — wipe all test/dummy data before real clients land.
 * Accessible only to the Founder. Reached via the Founder Command Center.
 */
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { apiClient } from "../../../shared/utils/apiClient";

const C = {
  bg:     "#0A0A0A",
  panel:  "#1A1A1A",
  gold:   "#D4AF37",
  amber:  "#FFB000",
  white:  "#F5F5F5",
  muted:  "#6B6B6B",
  red:    "#EF4444",
  green:  "#22C55E",
  border: "rgba(212,175,55,0.12)",
  dim:    "rgba(212,175,55,0.06)",
};

function Row({ label, value, danger }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: `1px solid ${C.border}` }}>
      <span style={{ fontFamily: "monospace", fontSize: 12, color: C.muted }}>{label}</span>
      <span style={{ fontFamily: "monospace", fontSize: 16, fontWeight: 700, color: danger && value > 0 ? C.amber : C.white }}>{value ?? "…"}</span>
    </div>
  );
}

const STAGES = { idle: "idle", previewing: "previewing", confirming: "confirming", executing: "executing", done: "done", error: "error" };

export default function FounderCleanup() {
  const [stage,   setStage]   = useState(STAGES.idle);
  const [preview, setPreview] = useState(null);
  const [result,  setResult]  = useState(null);
  const [error,   setError]   = useState(null);
  const [confirm, setConfirm] = useState("");

  useEffect(() => {
    // Load preview immediately on mount
    setStage(STAGES.previewing);
    apiClient("founder/cleanup/preview")
      .then(data => { setPreview(data.preview); setStage(STAGES.confirming); })
      .catch(e  => { setError(e.message); setStage(STAGES.error); });
  }, []);

  const execute = async () => {
    if (confirm.trim().toUpperCase() !== "DELETE ALL TEST DATA") return;
    setStage(STAGES.executing);
    try {
      const data = await apiClient("founder/cleanup/execute", { method: "POST" });
      setResult(data);
      setStage(STAGES.done);
    } catch (e) {
      setError(e.message);
      setStage(STAGES.error);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: C.bg, padding: "3rem 2rem", color: C.white }}>
      <div style={{ maxWidth: 600, margin: "0 auto" }}>

        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <Link to="/hq/founder" style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, textDecoration: "none", letterSpacing: "0.15em" }}>
            ← COMMAND CENTER
          </Link>
          <h1 style={{ fontFamily: "Georgia, serif", fontSize: 24, fontWeight: 400, color: C.gold, marginTop: 16, marginBottom: 6 }}>
            Pre-Launch Cleanup
          </h1>
          <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.6, maxWidth: 480 }}>
            Wipe all test accounts, dummy memberships, and placeholder financial records
            before your first real client onboards. Staff accounts and RBAC configuration
            are always preserved.
          </p>
        </div>

        {/* Preserved accounts notice */}
        <div style={{ padding: "14px 18px", border: `1px solid ${C.border}`, background: C.dim, marginBottom: 32 }}>
          <p style={{ fontFamily: "monospace", fontSize: 9, letterSpacing: "0.18em", color: C.gold, marginBottom: 10 }}>ALWAYS PRESERVED</p>
          {["founder@africalrmc.com", "admin@africalrmc.com", "hq@africalrmc.com"].map(e => (
            <p key={e} style={{ fontFamily: "monospace", fontSize: 11, color: C.white, marginBottom: 4 }}>✓ {e}</p>
          ))}
        </div>

        {/* Preview counts */}
        {(stage === STAGES.previewing || stage === STAGES.confirming || stage === STAGES.executing) && (
          <div style={{ marginBottom: 32 }}>
            <p style={{ fontFamily: "monospace", fontSize: 9, letterSpacing: "0.18em", color: C.muted, marginBottom: 16 }}>WHAT WILL BE DELETED</p>
            <Row label="Test user accounts"        value={stage === STAGES.previewing ? "…" : preview?.test_users}          danger />
            <Row label="Test memberships"          value={stage === STAGES.previewing ? "…" : preview?.test_memberships}     danger />
            <Row label="Test sessions"             value={stage === STAGES.previewing ? "…" : preview?.test_sessions}        danger />
            <Row label="Treasury transactions"     value={stage === STAGES.previewing ? "…" : preview?.treasury_transactions} danger />
            <Row label="Risk events"               value={stage === STAGES.previewing ? "…" : preview?.risk_events}          danger />
            <Row label="Internal messages"         value={stage === STAGES.previewing ? "…" : preview?.internal_messages}    danger />
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0" }}>
              <span style={{ fontFamily: "monospace", fontSize: 12, color: C.green }}>Staff accounts preserved</span>
              <span style={{ fontFamily: "monospace", fontSize: 16, fontWeight: 700, color: C.green }}>{stage === STAGES.previewing ? "…" : preview?.preserved_staff}</span>
            </div>
          </div>
        )}

        {/* Confirmation form */}
        {stage === STAGES.confirming && (
          <div style={{ border: `1px solid ${C.red}44`, padding: "20px 20px 24px", marginBottom: 24 }}>
            <p style={{ fontFamily: "monospace", fontSize: 9, letterSpacing: "0.18em", color: C.red, marginBottom: 14 }}>CONFIRM DELETION</p>
            <p style={{ fontSize: 13, color: C.muted, marginBottom: 18, lineHeight: 1.6 }}>
              This cannot be undone. Type <strong style={{ color: C.white }}>DELETE ALL TEST DATA</strong> to confirm.
            </p>
            <input
              type="text"
              value={confirm}
              onChange={e => setConfirm(e.target.value)}
              placeholder="DELETE ALL TEST DATA"
              style={{
                width: "100%", boxSizing: "border-box",
                background: "#111", border: `1px solid ${C.border}`,
                color: C.white, fontFamily: "monospace", fontSize: 12,
                padding: "10px 14px", marginBottom: 16, outline: "none",
              }}
            />
            <button
              onClick={execute}
              disabled={confirm.trim().toUpperCase() !== "DELETE ALL TEST DATA"}
              style={{
                width: "100%", padding: "12px",
                background: confirm.trim().toUpperCase() === "DELETE ALL TEST DATA" ? C.red : "#2a1a1a",
                border: `1px solid ${C.red}`,
                color: C.white, fontFamily: "monospace", fontSize: 11,
                letterSpacing: "0.15em", textTransform: "uppercase",
                cursor: confirm.trim().toUpperCase() === "DELETE ALL TEST DATA" ? "pointer" : "not-allowed",
                opacity: confirm.trim().toUpperCase() === "DELETE ALL TEST DATA" ? 1 : 0.5,
                transition: "background 0.2s",
              }}
            >
              Execute Cleanup
            </button>
          </div>
        )}

        {/* Executing */}
        {stage === STAGES.executing && (
          <div style={{ textAlign: "center", padding: "2rem 0" }}>
            <p style={{ fontFamily: "monospace", fontSize: 13, color: C.amber, letterSpacing: "0.12em" }}>Executing…</p>
          </div>
        )}

        {/* Done */}
        {stage === STAGES.done && result && (
          <div style={{ padding: "24px", border: `1px solid ${C.green}44`, background: "rgba(34,197,94,0.05)" }}>
            <p style={{ fontFamily: "monospace", fontSize: 9, letterSpacing: "0.18em", color: C.green, marginBottom: 14 }}>CLEANUP COMPLETE</p>
            <p style={{ fontSize: 14, color: C.white, marginBottom: 8 }}>
              {result.deletedUsers} test accounts removed.
            </p>
            <p style={{ fontSize: 12, color: C.muted, lineHeight: 1.6, marginBottom: 20 }}>{result.message}</p>
            <Link
              to="/hq/founder"
              style={{ fontFamily: "monospace", fontSize: 10, color: C.gold, textDecoration: "none", letterSpacing: "0.15em", borderBottom: `1px solid ${C.gold}44`, paddingBottom: 2 }}
            >
              RETURN TO COMMAND CENTER →
            </Link>
          </div>
        )}

        {/* Error */}
        {stage === STAGES.error && (
          <div style={{ padding: "16px 20px", border: `1px solid ${C.red}44`, color: C.red, fontFamily: "monospace", fontSize: 12 }}>
            Error: {error}
          </div>
        )}

      </div>
    </div>
  );
}
