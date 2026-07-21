import HQWingShell from "../HQWingShell";
import SectionHeader from "../../../components/hq/SectionHeader";
import MetricCard from "../../../components/hq/MetricCard";
import { ADMIN_NAV } from "./_nav";

const RISK_EVENTS = [
  { id: "RSK-044", type: "Transfer anomaly", member: "MBR-3871",  amount: "GMD 28,400", severity: "high",   status: "open" },
  { id: "RSK-045", type: "Duplicate payment", member: "MBR-3900", amount: "GMD 4,200",  severity: "medium", status: "resolved" },
  { id: "RSK-046", type: "Late settlement",  member: "—",          amount: "GMD 140,000",severity: "medium", status: "open" },
  { id: "RSK-047", type: "Unmatched receipt", member: "MBR-3920", amount: "GMD 11,750", severity: "low",    status: "in_progress" },
];

const SETTLEMENTS = [
  { id: "STL-021", period: "Jun 2026", total: "GMD 412,800", status: "settled",  date: "02 Jul 2026" },
  { id: "STL-022", period: "Jul 2026 (partial)", total: "GMD 221,700", status: "pending",  date: "—" },
];

const SEV_STYLE = {
  high:   "text-red-400 bg-red-500/10 border-red-500/20",
  medium: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  low:    "text-gray-500 bg-white/5 border-white/10",
};
const STATUS_STYLE = {
  open:        "text-blue-400 bg-blue-500/10 border-blue-500/20",
  in_progress: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  resolved:    "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  settled:     "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  pending:     "text-amber-400 bg-amber-500/10 border-amber-500/20",
};

export default function AdminTreasury() {
  return (
    <HQWingShell wingLabel="Admin Area" navItems={ADMIN_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Admin Area</p>
          <h1 className="text-xl font-serif font-semibold text-gray-100">Treasury Controls</h1>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Balance"       value="GMD 2.4M"  trend="Net position" trendUp={null} />
          <MetricCard label="MTD Inflows"   value="GMD 640K"  trend="+4.2% vs last month" trendUp={true} />
          <MetricCard label="MTD Outflows"  value="GMD 418K"  trend="+1.1% vs last month" trendUp={false} />
          <MetricCard label="Open Risk"     value="3"         trend="2 high severity" trendUp={false} />
        </div>

        {/* Treasury controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Freeze Account",       desc: "Suspend a member's financial activity", action: "Issue Freeze" },
            { label: "Manual Settlement",    desc: "Trigger an out-of-cycle settlement batch", action: "Initiate" },
            { label: "Override Threshold",   desc: "Raise transaction approval limit", action: "Configure" },
          ].map((c) => (
            <div key={c.label} className="p-5 rounded-xl border border-white/8 bg-white/3 flex flex-col gap-3">
              <div>
                <p className="text-sm font-semibold text-gray-200">{c.label}</p>
                <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{c.desc}</p>
              </div>
              <button className="mt-auto self-start text-xs font-mono text-amber-500 hover:text-amber-400 transition-colors border border-amber-500/30 hover:border-amber-400/50 px-3 py-1.5 rounded-lg">
                {c.action}
              </button>
            </div>
          ))}
        </div>

        {/* Risk dashboard */}
        <div>
          <SectionHeader title="Risk Dashboard" subtitle="Flagged transactions requiring executive review" />
          <div className="overflow-x-auto rounded-xl border border-white/8">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/8 bg-white/3">
                  {["Ref", "Type", "Member", "Amount", "Severity", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {RISK_EVENTS.map((r) => (
                  <tr key={r.id} className="hover:bg-white/3 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-gray-600">{r.id}</td>
                    <td className="px-4 py-3 text-gray-300">{r.type}</td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-500">{r.member}</td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-300">{r.amount}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${SEV_STYLE[r.severity]}`}>{r.severity}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${STATUS_STYLE[r.status]}`}>{r.status.replace("_", " ")}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Settlement logs */}
        <div>
          <SectionHeader title="Settlement Logs" />
          <div className="overflow-x-auto rounded-xl border border-white/8">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/8 bg-white/3">
                  {["Ref", "Period", "Total", "Settlement Date", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {SETTLEMENTS.map((s) => (
                  <tr key={s.id} className="hover:bg-white/3 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-gray-600">{s.id}</td>
                    <td className="px-4 py-3 text-gray-300">{s.period}</td>
                    <td className="px-4 py-3 text-xs font-mono text-amber-400">{s.total}</td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-500">{s.date}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${STATUS_STYLE[s.status]}`}>{s.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </HQWingShell>
  );
}
