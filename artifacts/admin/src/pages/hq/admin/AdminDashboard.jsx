import { Link, useNavigate } from "react-router-dom";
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

const WING_TILES = [
  { label: "Staff Management",  sub: "Accounts, roles & access",  href: "/hq/admin/members",    accent: "#60a5fa" },
  { label: "Member Registry",   sub: "View & manage members",     href: "/hq/admin/members",    accent: "#a78bfa" },
  { label: "Treasury",          sub: "Financial controls",        href: "/hq/admin/treasury",   accent: "#34d399" },
  { label: "Compliance",        sub: "Regulatory oversight",      href: "/hq/admin/compliance", accent: "#f59e0b" },
  { label: "HQ Access",         sub: "Enter Headquarters",        href: "/hq/main",             accent: "#D4AF37" },
];

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isFounder = user?.role === "founder";

  return (
    <HQWingShell wingLabel="Admin Area" navItems={ADMIN_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Page heading */}
        <div>
          <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Executive Overview</p>
          <h1 className="text-xl font-serif font-semibold text-gray-100">Admin Dashboard</h1>
        </div>

        {/* Wing navigation tiles */}
        <div>
          <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-3">Quick Navigate</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {WING_TILES.map((t) => (
              <button
                key={t.label}
                onClick={() => navigate(t.href)}
                className="text-left p-4 rounded-xl border border-white/8 bg-white/3 hover:bg-white/6 hover:border-white/15 transition-all duration-150 group"
              >
                <div
                  className="w-1.5 h-1.5 rounded-full mb-3"
                  style={{ background: t.accent }}
                />
                <p className="text-sm font-medium text-gray-200 group-hover:text-white transition-colors leading-tight">
                  {t.label}
                </p>
                <p className="text-xs text-gray-600 mt-1 font-mono leading-tight">{t.sub}</p>
              </button>
            ))}
          </div>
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

        {/* Founder access point — non-discoverable, non-enumerable, non-scannable */}
        {isFounder && (
          <Link
            to="/hq/founder"
            style={{ position: "fixed", bottom: 24, right: 28, opacity: 0.18, color: "#D4AF37", fontSize: 22, lineHeight: 1, textDecoration: "none", userSelect: "none" }}
          >
            ⬡
          </Link>
        )}
      </div>
    </HQWingShell>
  );
}
