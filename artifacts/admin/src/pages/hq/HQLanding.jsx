import { useNavigate } from "react-router-dom";

const C = {
  bg:     "#080c14",
  panel:  "#0d1220",
  gold:   "#D4AF37",
  white:  "#f1f5f9",
  muted:  "#94a3b8",
  border: "rgba(212,175,55,0.20)",
};

export default function HQLanding() {
  const navigate = useNavigate();

  return (
    <div style={{ minHeight: "100vh", background: C.bg, color: C.white, display: "flex", flexDirection: "column" }}>

      {/* Gold sovereign line */}
      <div style={{ height: 1, background: `linear-gradient(to right, transparent, ${C.gold}50, transparent)` }} />

      {/* Hero */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 24px 60px" }}>
        <div style={{ textAlign: "center", maxWidth: 640 }}>

          <div style={{ fontSize: 28, color: C.gold, marginBottom: 8, lineHeight: 1 }}>⬡</div>
          <h1 style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 28, fontWeight: 700, color: C.gold, marginBottom: 12, letterSpacing: "0.02em", lineHeight: 1.2 }}>
            Legacy Rental Management Consortium
          </h1>
          <p style={{ fontSize: 14, color: C.muted, marginBottom: 40, letterSpacing: "0.12em", fontFamily: "monospace", textTransform: "uppercase" }}>
            Headquarters · Administration &amp; Backoffice
          </p>

          {/* Login buttons */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12, alignItems: "center" }}>
            <button
              onClick={() => navigate("/hq/login")}
              style={{
                width: 280, padding: "13px 0",
                background: C.gold, color: "#0a0a0a",
                fontWeight: 700, fontSize: 13, letterSpacing: "0.1em",
                border: "none", cursor: "pointer", fontFamily: "monospace", textTransform: "uppercase",
                transition: "opacity 0.2s",
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = "0.88"}
              onMouseLeave={e => e.currentTarget.style.opacity = "1"}
            >
              Administration Login
            </button>
            <button
              onClick={() => navigate("/hq/login")}
              style={{
                width: 280, padding: "13px 0",
                background: "none", color: C.white,
                fontSize: 13, letterSpacing: "0.1em",
                border: `1px solid rgba(255,255,255,0.18)`, cursor: "pointer",
                fontFamily: "monospace", textTransform: "uppercase",
                transition: "border-color 0.2s, color 0.2s",
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = C.gold + "66"; e.currentTarget.style.color = C.gold; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "rgba(255,255,255,0.18)"; e.currentTarget.style.color = C.white; }}
            >
              Backoffice Login
            </button>
          </div>

          <p style={{ fontFamily: "monospace", fontSize: 10, color: C.muted, marginTop: 20, letterSpacing: "0.08em" }}>
            All sessions are recorded and audited.
          </p>
        </div>
      </div>

      {/* Mission */}
      <div style={{ background: C.panel, padding: "48px 24px", borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}` }}>
        <p style={{ maxWidth: 720, margin: "0 auto", textAlign: "center", fontSize: 14, color: C.muted, lineHeight: 1.8 }}>
          LRMC is committed to making renting a home in Africa easier for property owners and renters,
          creating opportunities for drivers, and generating both remote and office jobs for Africans.
          We operate under Allah's decree and strive to make life easier for others and ourselves.
        </p>
      </div>

      {/* Pillars */}
      <div style={{ padding: "60px 24px", background: C.bg }}>
        <div style={{ maxWidth: 900, margin: "0 auto", display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 20 }}>
          {[
            { title: "Administration",        desc: "Staff management, member registry, and platform oversight." },
            { title: "Backoffice Operations", desc: "Document verification, settlement processing, risk checks, and workflow support." },
            { title: "HQ Operations",         desc: "Regional coordination, platform metrics, and business performance monitoring." },
          ].map(p => (
            <div key={p.title} style={{ padding: "24px", border: `1px solid ${C.border}`, background: C.panel, textAlign: "center" }}>
              <h3 style={{ fontFamily: "Georgia, serif", fontSize: 16, fontWeight: 600, color: C.gold, marginBottom: 10 }}>{p.title}</h3>
              <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.6 }}>{p.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer style={{ background: C.panel, padding: "24px", textAlign: "center", borderTop: `1px solid ${C.border}` }}>
        <p style={{ fontFamily: "monospace", fontSize: 11, color: C.muted, lineHeight: 1.8 }}>
          Legacy Rental Management Consortium Headquarters<br />
          Administration &amp; Backoffice Division · © 2026 LRMC Consortium
        </p>
      </footer>
    </div>
  );
}
