import { Link } from "react-router-dom";
import HQWingShell from "../HQWingShell";
import MetricCard from "../../../components/hq/MetricCard";
import SectionHeader from "../../../components/hq/SectionHeader";
import TaskList from "../../../components/hq/TaskList";
import { ADMIN_NAV } from "./_nav";
import { useAuth } from "../../../context/AuthContext";

const METRICS = [
  { label: "Active Members",  value: "1,284", trend: "+12 this month", trendUp: true  },
  { label: "Treasury Balance", value: "GMD 2.4M", trend: "Settled 3 days ago", trendUp: null },
  { label: "Open Compliance", value: "7",  trend: "2 critical", trendUp: false },
  { label: "Pending Docs",    value: "34",  trend: "+8 since yesterday", trendUp: false },
];

const COMPLIANCE_ALERTS = [
  { id: 1, title: "Unverified host lease — Lot 14, Kololi",   priority: "high",   status: "open",        age: "2d" },
  { id: 2, title: "Suspicious treasury transfer flagged",     priority: "high",   status: "open",        age: "1d" },
  { id: 3, title: "KYC document expired — Member #3871",      priority: "medium", status: "in_progress", age: "4d" },
  { id: 4, title: "Staff access review due — Q3",             priority: "medium", status: "open",        age: "7d" },
  { id: 5, title: "AML check pending — settlement batch 22",  priority: "low",    status: "open",        age: "1d" },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const isFounder = user?.role === "founder";

  return (
    <HQWingShell wingLabel="Admin Area" navItems={ADMIN_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Page heading */}
        <div>
          <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Executive Overview</p>
          <h1 className="text-xl font-serif font-semibold text-gray-100">Admin Dashboard</h1>
        </div>

        {/* Metrics row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {METRICS.map((m) => (
            <MetricCard key={m.label} {...m} />
          ))}
        </div>

        {/* Treasury snapshot */}
        <div>
          <SectionHeader
            title="Treasury Snapshot"
            subtitle="Last settlement · 18 Jul 2026"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-white/8 bg-white/3 space-y-1">
              <p className="text-xs font-mono text-gray-600">Inflows (MTD)</p>
              <p className="text-lg font-semibold text-emerald-400">GMD 640,200</p>
            </div>
            <div className="p-4 rounded-xl border border-white/8 bg-white/3 space-y-1">
              <p className="text-xs font-mono text-gray-600">Outflows (MTD)</p>
              <p className="text-lg font-semibold text-red-400">GMD 418,500</p>
            </div>
            <div className="p-4 rounded-xl border border-white/8 bg-white/3 space-y-1">
              <p className="text-xs font-mono text-gray-600">Net Position</p>
              <p className="text-lg font-semibold text-amber-400">GMD 221,700</p>
            </div>
          </div>
        </div>

        {/* Compliance alerts */}
        <div>
          <SectionHeader title="Compliance Alerts" subtitle="Requires executive attention" />
          <TaskList tasks={COMPLIANCE_ALERTS} emptyMessage="No active compliance alerts." />
        </div>

        {/* Member statistics */}
        <div>
          <SectionHeader title="Member Statistics" subtitle="As of today" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: "Full Members",   value: "1,284" },
              { label: "Tenants",        value: "891" },
              { label: "Hosts",          value: "393" },
              { label: "Pending Review", value: "47", accent: true },
            ].map((s) => (
              <div key={s.label} className="p-4 rounded-xl border border-white/8 bg-white/3 text-center">
                <p className={`text-2xl font-semibold ${s.accent ? "text-amber-400" : "text-gray-200"}`}>{s.value}</p>
                <p className="text-xs text-gray-600 font-mono mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Founder access point — invisible to all other roles ── */}
        {isFounder && (
          <div className="flex justify-end pt-4 border-t border-white/5">
            <Link
              to="/hq/founder"
              className="group flex items-center gap-2 text-[10px] font-mono text-amber-500/30 hover:text-amber-500/70 transition-all duration-300"
              title="Founder Command Center"
            >
              <svg
                className="w-3.5 h-3.5 opacity-40 group-hover:opacity-80 transition-opacity"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5L12 1z" />
              </svg>
              <span className="opacity-40 group-hover:opacity-80 transition-opacity tracking-widest uppercase">
                FCC
              </span>
            </Link>
          </div>
        )}
      </div>
    </HQWingShell>
  );
}
