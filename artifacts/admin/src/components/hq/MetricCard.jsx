/**
 * MetricCard — compact metric tile with value, label, and optional trend.
 * Props:
 *   label    — metric name
 *   value    — primary value (string or number)
 *   sub      — secondary label / unit (optional)
 *   trend    — trend text e.g. "+3 this week" (optional)
 *   trendUp  — true = green arrow, false = red arrow, undefined = neutral
 *   icon     — JSX icon (optional)
 */
export default function MetricCard({ label, value, sub, trend, trendUp, icon }) {
  const trendColor =
    trendUp === true  ? "text-emerald-400" :
    trendUp === false ? "text-red-400"     :
                        "text-gray-500";
  const trendArrow =
    trendUp === true  ? "↑" :
    trendUp === false ? "↓" :
                        "·";

  return (
    <div className="flex flex-col gap-2 p-4 rounded-xl border border-white/8 bg-white/3">
      <div className="flex items-center justify-between">
        <span className="text-xs text-gray-600 font-mono uppercase tracking-wider">{label}</span>
        {icon && <span className="text-gray-700 w-4 h-4">{icon}</span>}
      </div>
      <div className="flex items-end gap-2">
        <span className="text-2xl font-semibold text-gray-100 leading-none">{value}</span>
        {sub && <span className="text-xs text-gray-600 mb-0.5">{sub}</span>}
      </div>
      {trend && (
        <span className={`text-xs font-mono ${trendColor}`}>
          {trendArrow} {trend}
        </span>
      )}
    </div>
  );
}
