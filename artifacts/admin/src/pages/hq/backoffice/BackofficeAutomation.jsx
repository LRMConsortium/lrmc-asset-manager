import { useState } from "react";
import HQWingShell from "../HQWingShell";
import SectionHeader from "../../../components/hq/SectionHeader";
import MetricCard from "../../../components/hq/MetricCard";
import { BACKOFFICE_NAV } from "./_nav";

const TRIGGERS = [
  {
    id: "TRG-01", name: "KYC Expiry Alert",
    desc: "Notify member and assign staff task 30 days before KYC expiry.",
    status: "active", lastRun: "21 Jul 2026 · 06:00", runs: 1284,
  },
  {
    id: "TRG-02", name: "Intake Auto-Assignment",
    desc: "Round-robin assign new intake cases to available staff.",
    status: "active", lastRun: "21 Jul 2026 · 08:43", runs: 89,
  },
  {
    id: "TRG-03", name: "Overdue Task Escalation",
    desc: "Escalate any task open >5 days with no update to senior staff.",
    status: "active", lastRun: "20 Jul 2026 · 18:00", runs: 14,
  },
  {
    id: "TRG-04", name: "Settlement Pre-Check",
    desc: "Run balance reconciliation 24 hours before scheduled settlement.",
    status: "paused", lastRun: "01 Jul 2026 · 12:00", runs: 22,
  },
  {
    id: "TRG-05", name: "Host Confirmation Reminder",
    desc: "Re-send host confirmation request if no response within 48 hours.",
    status: "active", lastRun: "21 Jul 2026 · 09:00", runs: 31,
  },
];

const ROUTING_RULES = [
  { condition: "Document type = KYC",       route: "→ KYC Review Queue", priority: 1 },
  { condition: "Document type = Contract",  route: "→ Contracts Team",   priority: 2 },
  { condition: "Status = Escalated",        route: "→ Admin Escalation",  priority: 1 },
  { condition: "Applicant type = Host",     route: "→ Host Onboarding",   priority: 3 },
  { condition: "Risk score > 75",           route: "→ Risk Review",        priority: 1 },
];

export default function BackofficeAutomation() {
  const [triggers, setTriggers] = useState(TRIGGERS);

  const toggleTrigger = (id) => {
    setTriggers((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === "active" ? "paused" : "active" }
          : t
      )
    );
  };

  return (
    <HQWingShell wingLabel="Back Office" navItems={BACKOFFICE_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Back Office</p>
          <h1 className="text-xl font-serif font-semibold text-gray-100">Automation</h1>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Active Triggers" value="4"   trend="1 paused" trendUp={null} />
          <MetricCard label="Runs Today"      value="12"  trend="All successful" trendUp={true} />
          <MetricCard label="Tasks Auto-Created" value="38" trend="This month" trendUp={true} />
          <MetricCard label="Routing Rules"   value="5"   trend="All active" trendUp={null} />
        </div>

        {/* Workflow triggers */}
        <div>
          <SectionHeader title="Workflow Triggers" subtitle="Automated event-driven actions" />
          <div className="space-y-3">
            {triggers.map((t) => (
              <div
                key={t.id}
                className={`flex items-start gap-4 p-4 rounded-xl border transition-colors ${
                  t.status === "active"
                    ? "border-white/8 bg-white/3"
                    : "border-white/5 bg-white/1 opacity-60"
                }`}
              >
                {/* Toggle */}
                <button
                  onClick={() => toggleTrigger(t.id)}
                  title={t.status === "active" ? "Pause" : "Activate"}
                  className={`mt-0.5 flex-shrink-0 w-9 h-5 rounded-full transition-colors relative ${
                    t.status === "active" ? "bg-amber-500" : "bg-white/15"
                  }`}
                >
                  <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${
                    t.status === "active" ? "left-4" : "left-0.5"
                  }`} />
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="text-sm font-semibold text-gray-200">{t.name}</p>
                    <span className="text-[10px] font-mono text-gray-700">{t.id}</span>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed mb-2">{t.desc}</p>
                  <div className="flex gap-4 text-xs font-mono text-gray-700">
                    <span>Last run: <span className="text-gray-600">{t.lastRun}</span></span>
                    <span>Total runs: <span className="text-gray-600">{t.runs.toLocaleString()}</span></span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Auto-routing rules */}
        <div>
          <SectionHeader title="Auto-Routing Rules" subtitle="Condition-based document and task routing" />
          <div className="rounded-xl border border-white/8 overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/8 bg-white/3">
                  {["Priority", "Condition", "Route"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {ROUTING_RULES.map((r) => (
                  <tr key={r.condition} className="hover:bg-white/3 transition-colors">
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                        r.priority === 1
                          ? "text-red-400 bg-red-500/10 border-red-500/20"
                          : r.priority === 2
                          ? "text-amber-400 bg-amber-500/10 border-amber-500/20"
                          : "text-gray-500 bg-white/5 border-white/10"
                      }`}>P{r.priority}</span>
                    </td>
                    <td className="px-4 py-3 text-gray-400 font-mono text-xs">{r.condition}</td>
                    <td className="px-4 py-3 text-amber-400 font-mono text-xs">{r.route}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Staff task automation */}
        <div>
          <SectionHeader title="Staff Task Automation" subtitle="Recently auto-created tasks" />
          <div className="space-y-2">
            {[
              { task: "KYC expiry reminder sent to MBR-3871", trigger: "TRG-01", time: "06:00" },
              { task: "Intake CASE-043 assigned to A. Ceesay", trigger: "TRG-02", time: "08:43" },
              { task: "Host confirmation resent — Mariama Sowe", trigger: "TRG-05", time: "09:00" },
            ].map((e) => (
              <div key={e.task} className="flex items-center gap-3 px-4 py-2.5 rounded-lg border border-white/5 bg-white/2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
                <span className="flex-1 text-xs text-gray-400">{e.task}</span>
                <span className="text-[10px] font-mono text-gray-700">{e.trigger}</span>
                <span className="text-[10px] font-mono text-gray-700">{e.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </HQWingShell>
  );
}
