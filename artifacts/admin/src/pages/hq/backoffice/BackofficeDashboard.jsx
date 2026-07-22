import HQWingShell from "../HQWingShell";
import SectionHeader from "../../../components/hq/SectionHeader";
import MetricCard from "../../../components/hq/MetricCard";
import TaskList from "../../../components/hq/TaskList";
import { BACKOFFICE_NAV } from "./_nav";

const WORK_QUEUE = [
  { id: 1, title: "Process KYC — Binta Jallow",            priority: "high",   status: "open",        age: "2d",  assignee: "Unassigned" },
  { id: 2, title: "Verify host residency — Lot 22, Serrekunda", priority: "high", status: "in_progress", age: "1d", assignee: "A. Ceesay" },
  { id: 3, title: "Tenancy renewal intake — Mariama Sowe", priority: "medium", status: "open",        age: "1d",  assignee: "Unassigned" },
  { id: 4, title: "AML document pack — Batch 22",          priority: "medium", status: "in_progress", age: "12h", assignee: "F. Jallow" },
  { id: 5, title: "Support ticket STP-094 — billing dispute", priority: "low", status: "open",       age: "3d",  assignee: "Unassigned" },
  { id: 6, title: "Case review — MBR-3931 appeal",         priority: "low",    status: "blocked",     age: "5d",  assignee: "A. Ceesay" },
];

const ALERTS = [
  { label: "New Intakes",       value: 8,  color: "amber" },
  { label: "Overdue Tasks",     value: 3,  color: "red"   },
  { label: "Docs Awaiting QC",  value: 11, color: "blue"  },
  { label: "Unassigned Cases",  value: 4,  color: "amber" },
];

const RISK_SETTLEMENTS = [
  { label: "Active Risk Flags",   value: 5,  color: "red",   note: "3 high severity" },
  { label: "Pending Settlements", value: 12, color: "amber", note: "GMD 84,200 total" },
  { label: "Cleared Today",       value: 4,  color: "blue",  note: "GMD 31,000" },
  { label: "Disputed",            value: 2,  color: "red",   note: "Escalated" },
];

export default function BackofficeDashboard() {
  return (
    <HQWingShell wingLabel="Back Office" navItems={BACKOFFICE_NAV} mode="backoffice">
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Back Office</p>
          <h1 className="text-xl font-serif font-semibold text-gray-100">Staff Overview</h1>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Open Tasks"      value="14" trend="+3 since yesterday" trendUp={false} />
          <MetricCard label="Pending Docs"    value="34" trend="11 awaiting QC" trendUp={false} />
          <MetricCard label="Active Cases"    value="9"  trend="2 escalated" trendUp={null} />
          <MetricCard label="Completed Today" value="6"  trend="Good pace" trendUp={true} />
        </div>

        {/* Intake alerts */}
        <div>
          <SectionHeader title="Intake Alerts" subtitle="Requires immediate staff attention" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {ALERTS.map((a) => (
              <div key={a.label} className={`p-4 rounded-xl border text-center ${
                a.color === "red"   ? "border-red-500/20 bg-red-500/5" :
                a.color === "blue"  ? "border-blue-500/20 bg-blue-500/5" :
                                      "border-amber-500/20 bg-amber-500/5"
              }`}>
                <p className={`text-2xl font-semibold ${
                  a.color === "red"  ? "text-red-400" :
                  a.color === "blue" ? "text-blue-400" :
                                       "text-amber-400"
                }`}>{a.value}</p>
                <p className="text-xs text-gray-600 font-mono mt-1">{a.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Work queue */}
        <div>
          <SectionHeader title="Work Queue" subtitle="All open staff tasks" />
          <TaskList tasks={WORK_QUEUE} emptyMessage="No open tasks — queue is clear." />
        </div>

        {/* Risk flags & settlement */}
        <div>
          <SectionHeader title="Risk & Settlement" subtitle="Live flags and settlement queue" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {RISK_SETTLEMENTS.map((r) => (
              <div key={r.label} className={`p-4 rounded-xl border text-center ${
                r.color === "red"   ? "border-red-500/20 bg-red-500/5" :
                r.color === "blue"  ? "border-blue-500/20 bg-blue-500/5" :
                                      "border-amber-500/20 bg-amber-500/5"
              }`}>
                <p className={`text-2xl font-semibold ${
                  r.color === "red"  ? "text-red-400" :
                  r.color === "blue" ? "text-blue-400" :
                                       "text-amber-400"
                }`}>{r.value}</p>
                <p className="text-xs text-gray-600 font-mono mt-1">{r.label}</p>
                <p className="text-xs text-gray-700 mt-0.5">{r.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Pending documents summary */}
        <div>
          <SectionHeader title="Pending Documents" subtitle="Documents awaiting staff processing" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { type: "KYC / Identity",   count: 9, age: "Oldest: 4 days" },
              { type: "Contracts",        count: 14, age: "Oldest: 7 days" },
              { type: "Compliance Packs", count: 11, age: "Oldest: 2 days" },
            ].map((d) => (
              <div key={d.type} className="p-4 rounded-xl border border-white/8 bg-white/3">
                <p className="text-xs font-mono text-gray-600 mb-2">{d.type}</p>
                <p className="text-2xl font-semibold text-gray-200">{d.count}</p>
                <p className="text-xs text-gray-700 font-mono mt-1">{d.age}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </HQWingShell>
  );
}
