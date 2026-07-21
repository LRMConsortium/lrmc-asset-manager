import { Link } from "react-router-dom";

/**
 * PortalCard — a navigable card linking to a sub-section within an HQ wing.
 * Props:
 *   href       — destination route
 *   icon       — JSX icon element
 *   title      — card heading
 *   description — one-liner subtitle
 *   badge      — optional status badge text
 *   badgeColor — "amber" | "green" | "red" | "blue" (default "amber")
 */
export default function PortalCard({ href, icon, title, description, badge, badgeColor = "amber" }) {
  const badgeClasses = {
    amber: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    green: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    red:   "bg-red-500/10 text-red-400 border-red-500/20",
    blue:  "bg-blue-500/10 text-blue-400 border-blue-500/20",
  }[badgeColor] || "bg-amber-500/10 text-amber-400 border-amber-500/20";

  return (
    <Link
      to={href}
      className="group flex flex-col gap-3 p-5 rounded-xl border border-white/8 bg-white/3 hover:bg-white/6 hover:border-white/15 transition-all duration-150 hover:-translate-y-px"
    >
      <div className="flex items-start justify-between">
        <div className="w-10 h-10 rounded-lg bg-white/8 flex items-center justify-center text-gray-300 group-hover:text-white transition-colors">
          {icon}
        </div>
        {badge && (
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${badgeClasses}`}>
            {badge}
          </span>
        )}
      </div>
      <div>
        <h3 className="text-sm font-semibold text-gray-200 group-hover:text-white transition-colors mb-0.5">
          {title}
        </h3>
        <p className="text-xs text-gray-600 leading-relaxed">{description}</p>
      </div>
      <div className="flex items-center gap-1 text-xs text-gray-600 group-hover:text-gray-400 transition-colors mt-auto">
        <span>Open</span>
        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path d="M13 7l5 5m0 0l-5 5m5-5H6" />
        </svg>
      </div>
    </Link>
  );
}
