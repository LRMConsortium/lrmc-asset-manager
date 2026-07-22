import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { apiClient } from "../../shared/utils/apiClient";

/** Top-level platform summary shown above the portal grid */
const SOVEREIGN_METRICS = [
  { label: "Active Regions",  value: "4",        sub: "Gambia · Senegal · Sierra Leone · UK" },
  { label: "Total Members",   value: "1,284",     sub: "+12 this month" },
  { label: "Treasury Balance",value: "GMD 2.4M",  sub: "Net position: GMD 221,700" },
  { label: "Compliance Items",value: "7",         sub: "2 critical" },
];

const PORTALS = [
  {
    position: "north",
    label: "Admin Area",
    description: "User management, memberships, and platform settings",
    href: "/hq/admin",
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
      </svg>
    ),
    color: "from-blue-600/20 to-blue-800/10 border-blue-500/30 hover:border-blue-400/60",
    iconBg: "bg-blue-500/15 text-blue-400",
  },
  {
    position: "east",
    label: "Back Office",
    description: "Documents, compliance, finance operations, and staff tools",
    href: "/hq/backoffice",
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0" />
      </svg>
    ),
    color: "from-emerald-600/20 to-emerald-800/10 border-emerald-500/30 hover:border-emerald-400/60",
    iconBg: "bg-emerald-500/15 text-emerald-400",
  },
  {
    position: "south",
    label: "Members Area",
    description: "Membership records, applicants, and member services",
    href: "/hq/members",
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
      </svg>
    ),
    color: "from-violet-600/20 to-violet-800/10 border-violet-500/30 hover:border-violet-400/60",
    iconBg: "bg-violet-500/15 text-violet-400",
  },
  {
    position: "west",
    label: "Public Portal",
    description: "Public-facing information, announcements, and verification",
    href: "/hq/public",
    icon: (
      <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
      </svg>
    ),
    color: "from-orange-600/20 to-orange-800/10 border-orange-500/30 hover:border-orange-400/60",
    iconBg: "bg-orange-500/15 text-orange-400",
  },
];

export default function HQMain() {
  const { user, role } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await apiClient("auth/logout", "POST");
    } catch {
      // ignore — still redirect
    }
    navigate("/hq");
  };

  return (
    <div className="relative min-h-screen bg-[#0a0f1e] text-white flex flex-col">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/30 backdrop-blur-sm px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full border border-amber-500/50 bg-amber-500/10 flex items-center justify-center">
            <svg className="w-4 h-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 21V7.5L12 3l9 4.5V21M9 21V12h6v9" />
            </svg>
          </div>
          <h1 className="text-lg font-serif font-bold tracking-tight">LRMC Headquarters</h1>
        </div>

        <div className="flex items-center gap-4">
          <span className="px-3 py-1 rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-400 text-xs font-semibold uppercase tracking-wide">
            {role === "founder" ? "Founder" : role === "executive" ? "Executive" : role === "hq" ? "Headquarters" : role === "staff" ? "Staff" : "Admin"}
          </span>
          {user?.fullName && (
            <span className="text-gray-400 text-sm hidden md:block">{user.fullName}</span>
          )}
          <button
            onClick={handleLogout}
            className="text-gray-500 hover:text-gray-300 text-sm transition-colors flex items-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
            </svg>
            Logout
          </button>
        </div>
      </header>

      {/* Suite */}
      <main className="flex-1 flex flex-col items-center justify-center p-8">
        {/* Sovereign metrics strip */}
        <div className="w-full max-w-2xl mb-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
            {SOVEREIGN_METRICS.map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-white/8 bg-white/3 p-4 text-center"
              >
                <p className="text-xl font-semibold text-amber-400 font-mono">{m.value}</p>
                <p className="text-xs text-gray-500 mt-1">{m.label}</p>
                <p className="text-[10px] text-gray-700 font-mono mt-0.5 leading-tight">{m.sub}</p>
              </div>
            ))}
          </div>

          <div className="text-center mb-6">
            <p className="text-gray-500 text-sm uppercase tracking-widest mb-2">Command Centre</p>
            <h2 className="text-2xl font-serif font-semibold text-gray-200">Select a Portal</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full max-w-2xl">
          {PORTALS.map((portal) => (
            <Link
              key={portal.position}
              to={portal.href}
              className={`group relative flex flex-col gap-4 p-6 rounded-xl border bg-gradient-to-br transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl ${portal.color}`}
            >
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${portal.iconBg}`}>
                {portal.icon}
              </div>
              <div>
                <h3 className="text-base font-semibold mb-1">{portal.label}</h3>
                <p className="text-gray-500 text-xs leading-relaxed">{portal.description}</p>
              </div>
              <svg
                className="absolute right-5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600 group-hover:text-gray-400 transition-colors"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          ))}
        </div>
      </main>

      <footer className="border-t border-white/5 py-4 px-8 flex justify-between text-gray-700 text-xs font-mono">
        <span>LRMC HQ · Restricted</span>
        <span>Session active</span>
      </footer>

      {/* Frosted Door — founder-only, architectural, not labeled */}
      {role === "founder" && (
        <div
          className="hq-frosted-door"
          onClick={() => navigate("/hq/founder")}
        />
      )}
    </div>
  );
}
