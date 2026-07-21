import HQWingShell from "../HQWingShell";
import SectionHeader from "../../../components/hq/SectionHeader";
import MetricCard from "../../../components/hq/MetricCard";
import { BACKOFFICE_NAV } from "./_nav";

const CASES = [
  {
    id: "CASE-041", member: "MBR-3931", name: "Isatou Barry",
    subject: "Account suspension appeal",
    priority: "high", status: "escalated", assignee: "A. Ceesay",
    opened: "15 Jul 2026", lastUpdate: "20 Jul 2026",
    escalationPath: "→ Admin review",
  },
  {
    id: "CASE-042", member: "MBR-3871", name: "Fatou Camara",
    subject: "Disputed tenancy lease terms",
    priority: "high", status: "in_progress", assignee: "F. Jallow",
    opened: "18 Jul 2026", lastUpdate: "21 Jul 2026",
    escalationPath: "→ Legal if unresolved by 25 Jul",
  },
  {
    id: "CASE-043", member: "MBR-3900", name: "Binta Jallow",
    subject: "KYC document re-submission request",
    priority: "medium", status: "open", assignee: "Unassigned",
    opened: "19 Jul 2026", lastUpdate: "19 Jul 2026",
    escalationPath: "—",
  },
  {
    id: "CASE-044", member: "MBR-3872", name: "Ousman Drammeh",
    subject: "Host fee query — June billing",
    priority: "low", status: "open", assignee: "Unassigned",
    opened: "20 Jul 2026", lastUpdate: "20 Jul 2026",
    escalationPath: "—",
  },
];

const PRIORITY_STYLE = {
  high:   "text-red-400 bg-red-500/10 border-red-500/20",
  medium: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  low:    "text-gray-500 bg-white/5 border-white/10",
};
const STATUS_STYLE = {
  open:        "text-blue-400 bg-blue-500/10 border-blue-500/20",
  in_progress: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  escalated:   "text-orange-400 bg-orange-500/10 border-orange-500/20",
  closed:      "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
};

export default function BackofficeCases() {
  return (
    <HQWingShell wingLabel="Back Office" navItems={BACKOFFICE_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Back Office</p>
          <h1 className="text-xl font-serif font-semibold text-gray-100">Case Files</h1>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Active Cases"   value="9"  trend="4 unassigned" trendUp={false} />
          <MetricCard label="Escalated"      value="2"  trend="Requires executive" trendUp={false} />
          <MetricCard label="Avg Age"        value="4d" trend="Target: 3 days" trendUp={false} />
          <MetricCard label="Closed (MTD)"   value="21" trend="+5 vs last month" trendUp={true} />
        </div>

        {/* Case list */}
        <div>
          <SectionHeader title="Open Cases" subtitle="All active case files" />
          <div className="space-y-3">
            {CASES.map((c) => (
              <div
                key={c.id}
                className="p-5 rounded-xl border border-white/8 bg-white/3 hover:bg-white/5 transition-colors"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-gray-600">{c.id}</span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${PRIORITY_STYLE[c.priority]}`}>
                      {c.priority}
                    </span>
                    <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${STATUS_STYLE[c.status]}`}>
                      {c.status.replace("_", " ")}
                    </span>
                  </div>
                  <button className="text-xs font-mono text-amber-500 hover:text-amber-400 transition-colors flex-shrink-0">
                    Open →
                  </button>
                </div>
                <p className="text-sm font-semibold text-gray-200 mb-0.5">{c.subject}</p>
                <p className="text-xs text-gray-600 mb-3">
                  {c.member} · {c.name}
                </p>
                <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs font-mono text-gray-700">
                  <span>Assignee: <span className="text-gray-500">{c.assignee}</span></span>
                  <span>Opened: <span className="text-gray-500">{c.opened}</span></span>
                  <span>Updated: <span className="text-gray-500">{c.lastUpdate}</span></span>
                  {c.escalationPath !== "—" && (
                    <span className="text-orange-500">{c.escalationPath}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Staff assignments summary */}
        <div>
          <SectionHeader title="Staff Assignments" subtitle="Case load per staff member" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { name: "A. Ceesay",   cases: 3, open: 2, escalated: 1 },
              { name: "F. Jallow",   cases: 2, open: 1, escalated: 0 },
              { name: "Unassigned",  cases: 4, open: 4, escalated: 0 },
            ].map((s) => (
              <div key={s.name} className="p-4 rounded-xl border border-white/8 bg-white/3">
                <p className="text-sm font-semibold text-gray-200 mb-3">{s.name}</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600 font-mono">Total</span>
                    <span className="text-gray-300">{s.cases}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600 font-mono">Open</span>
                    <span className="text-gray-300">{s.open}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600 font-mono">Escalated</span>
                    <span className={s.escalated > 0 ? "text-orange-400" : "text-gray-500"}>{s.escalated}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </HQWingShell>
  );
}
