import { Link, useLocation } from "wouter";
import { useAuth } from "../../context/AuthContext";
import { apiClient } from "../../shared/utils/apiClient";

/**
 * HQWingShell — shared chrome for Admin and Backoffice HQ wings.
 *
 * Props:
 *   wingLabel  — wing name shown in header, e.g. "Admin Area"
 *   navItems   — array of { href, label, icon, end? }
 *   children   — page content rendered in the main area
 *   mode       — visual variant: "admin" | "backoffice" | "hq" (default: "admin")
 *
 * Mode design tokens:
 *   admin       — obsidian bg, amber accent  (operational executive tier)
 *   backoffice  — obsidian bg, blue-slate accent  (staff/operations tier)
 *   hq          — deep navy bg, gold accent  (institutional sovereign tier)
 */

const WING_THEMES = {
  admin: {
    bg: "#0a0a0b",
    border: "rgba(255,255,255,0.05)",
    accentDot: "#f59e0b",        // amber-500
    accentDotBg: "rgba(245,158,11,0.15)",
    navActive: "rgba(245,158,11,0.10)",
    navActiveText: "#fbbf24",    // amber-400
    navText: "#6b7280",          // gray-500
    navHoverText: "#d1d5db",     // gray-300
    navHoverBg: "rgba(255,255,255,0.05)",
    footerText: "#374151",       // gray-700
    headerLabel: "#e5e7eb",      // gray-200
    backLink: "#6b7280",
    backLinkHover: "#d1d5db",
  },
  backoffice: {
    bg: "#080c12",
    border: "rgba(148,163,184,0.06)",  // slate hint
    accentDot: "#60a5fa",        // blue-400
    accentDotBg: "rgba(96,165,250,0.12)",
    navActive: "rgba(96,165,250,0.10)",
    navActiveText: "#93c5fd",    // blue-300
    navText: "#64748b",          // slate-500
    navHoverText: "#cbd5e1",     // slate-300
    navHoverBg: "rgba(148,163,184,0.06)",
    footerText: "#334155",       // slate-700
    headerLabel: "#e2e8f0",      // slate-200
    backLink: "#64748b",
    backLinkHover: "#cbd5e1",
  },
  hq: {
    bg: "#06080f",
    border: "rgba(212,175,55,0.08)",   // gold hint
    accentDot: "#D4AF37",        // gold
    accentDotBg: "rgba(212,175,55,0.12)",
    navActive: "rgba(212,175,55,0.10)",
    navActiveText: "#D4AF37",
    navText: "#555",
    navHoverText: "#ccc",
    navHoverBg: "rgba(212,175,55,0.05)",
    footerText: "#3a3520",
    headerLabel: "#ddd",
    backLink: "#555",
    backLinkHover: "#ccc",
  },
};

/** NavLink replacement — uses wouter useLocation for active detection */
function ActiveLink({ to, end = false, style, children, ...props }) {
  const [location] = useLocation();
  const isActive = end
    ? location === to
    : location === to || location.startsWith(to + "/");
  const computedStyle = typeof style === "function" ? style({ isActive }) : style;
  return (
    <Link to={to} style={computedStyle} {...props}>
      {children}
    </Link>
  );
}

export default function HQWingShell({ wingLabel, navItems, children, mode = "admin" }) {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const t = WING_THEMES[mode] ?? WING_THEMES.admin;

  const handleLogout = async () => {
    try { await apiClient("auth/logout", "POST"); } catch (_) { /* ignore */ }
    navigate("/hq/login");
  };

  return (
    <div style={{ minHeight: "100vh", background: t.bg, color: "#fff", display: "flex", flexDirection: "column" }}>
      {/* ── Header ── */}
      <header style={{
        borderBottom: `1px solid ${t.border}`,
        padding: "0 1.5rem",
        height: "3.5rem",
        display: "flex",
        alignItems: "center",
        gap: "0.75rem",
        flexShrink: 0,
      }}>
        <Link
          to="/hq/main"
          style={{ display: "flex", alignItems: "center", gap: "0.375rem", fontSize: "0.75rem", color: t.backLink, textDecoration: "none", transition: "color 0.15s" }}
          onMouseEnter={e => e.currentTarget.style.color = t.backLinkHover}
          onMouseLeave={e => e.currentTarget.style.color = t.backLink}
        >
          <svg style={{ width: "0.875rem", height: "0.875rem" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path d="M15 19l-7-7 7-7" />
          </svg>
          HQ Main
        </Link>
        <div style={{ width: "1px", height: "1rem", background: "rgba(255,255,255,0.10)" }} />
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <div style={{
            width: "1.25rem", height: "1.25rem", borderRadius: "0.25rem",
            background: t.accentDotBg, display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <div style={{ width: "0.5rem", height: "0.5rem", borderRadius: "50%", background: t.accentDot }} />
          </div>
          <span style={{ fontSize: "0.875rem", fontWeight: 600, color: t.headerLabel }}>{wingLabel}</span>
        </div>

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "1.25rem" }}>
          <span style={{ fontSize: "0.75rem", fontFamily: "monospace", color: t.footerText }}>{user?.role ?? "—"}</span>
          <button
            onClick={handleLogout}
            style={{ fontSize: "0.75rem", color: t.backLink, background: "none", border: "none", cursor: "pointer", transition: "color 0.15s" }}
            onMouseEnter={e => e.currentTarget.style.color = "#fff"}
            onMouseLeave={e => e.currentTarget.style.color = t.backLink}
          >
            Logout
          </button>
        </div>
      </header>

      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* ── Sidebar ── */}
        <nav style={{
          width: "13rem", borderRight: `1px solid ${t.border}`,
          padding: "0.75rem", display: "flex", flexDirection: "column", gap: "0.125rem", flexShrink: 0,
        }}>
          {navItems.map((item) => (
            <ActiveLink
              key={item.href}
              to={item.href}
              end={item.end ?? false}
              style={({ isActive }) => ({
                display: "flex", alignItems: "center", gap: "0.75rem",
                padding: "0.625rem 0.75rem", borderRadius: "0.5rem",
                fontSize: "0.875rem", textDecoration: "none", transition: "all 0.15s",
                background: isActive ? t.navActive : "transparent",
                color: isActive ? t.navActiveText : t.navText,
                fontWeight: isActive ? 500 : 400,
              })}
              onMouseEnter={e => {
                if (!e.currentTarget.dataset.active) {
                  e.currentTarget.style.background = t.navHoverBg;
                  e.currentTarget.style.color = t.navHoverText;
                }
              }}
              onMouseLeave={e => {
                if (!e.currentTarget.dataset.active) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = t.navText;
                }
              }}
            >
              <span style={{ width: "1rem", height: "1rem", flexShrink: 0 }}>{item.icon}</span>
              {item.label}
            </ActiveLink>
          ))}
        </nav>

        {/* ── Main ── */}
        <main style={{ flex: 1, overflowY: "auto", padding: "2rem" }}>
          {children}
        </main>
      </div>

      {/* ── Footer ── */}
      <footer style={{
        borderTop: `1px solid ${t.border}`,
        padding: "0.75rem 1.5rem",
        display: "flex", justifyContent: "space-between",
        color: t.footerText, fontSize: "0.75rem", fontFamily: "monospace", flexShrink: 0,
      }}>
        <span>LRMC HQ · Confidential</span>
        <span>Session active</span>
      </footer>
    </div>
  );
}
