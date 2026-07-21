import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { apiClient } from "../../shared/utils/apiClient";

/**
 * HQWingShell — shared chrome for Admin and Backoffice HQ wings.
 * Props:
 *   wingLabel  — wing name shown in header, e.g. "Admin Area"
 *   navItems   — array of { href, label, icon, end? }
 *   children   — page content rendered in the main area
 */
export default function HQWingShell({ wingLabel, navItems, children }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try { await apiClient("auth/logout", "POST"); } catch (_) { /* ignore */ }
    navigate("/hq/login");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-white flex flex-col">
      {/* ── Header ── */}
      <header className="border-b border-white/5 px-6 h-14 flex items-center gap-3 flex-shrink-0">
        <Link
          to="/hq/main"
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path d="M15 19l-7-7 7-7" />
          </svg>
          HQ Main
        </Link>
        <div className="w-px h-4 bg-white/10" />
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-amber-500/20 flex items-center justify-center">
            <div className="w-2 h-2 rounded-full bg-amber-500" />
          </div>
          <span className="text-sm font-semibold text-gray-200">{wingLabel}</span>
        </div>

        <div className="ml-auto flex items-center gap-5">
          <span className="text-xs font-mono text-gray-600">{user?.role ?? "—"}</span>
          <button
            onClick={handleLogout}
            className="text-xs text-gray-500 hover:text-white transition-colors"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* ── Sidebar ── */}
        <nav className="w-52 border-r border-white/5 p-3 flex flex-col gap-0.5 flex-shrink-0">
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              end={item.end ?? false}
              className={({ isActive }) =>
                isActive
                  ? "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm bg-amber-500/10 text-amber-400 font-medium"
                  : "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-500 hover:text-gray-300 hover:bg-white/5 transition-colors"
              }
            >
              <span className="w-4 h-4 flex-shrink-0">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* ── Main ── */}
        <main className="flex-1 overflow-y-auto p-8">
          {children}
        </main>
      </div>

      {/* ── Footer ── */}
      <footer className="border-t border-white/5 px-6 py-3 flex justify-between text-gray-700 text-xs font-mono flex-shrink-0">
        <span>LRMC HQ · Confidential</span>
        <span>Session active</span>
      </footer>
    </div>
  );
}
