import HQWingShell from "../HQWingShell";
import SectionHeader from "../../../components/hq/SectionHeader";
import MetricCard from "../../../components/hq/MetricCard";
import { ADMIN_NAV } from "./_nav";

const MEMBERS = [
  { id: "MBR-3871", name: "Fatou Camara",   role: "Tenant",    host: "Lamin Jallow",  status: "active",   residency: "Verified",   joined: "Jan 2024" },
  { id: "MBR-3872", name: "Ousman Drammeh", role: "Host",      host: "—",             status: "active",   residency: "Verified",   joined: "Mar 2023" },
  { id: "MBR-3900", name: "Binta Jallow",   role: "Tenant",    host: "Mariama Sowe",  status: "pending",  residency: "Unverified", joined: "Jul 2026" },
  { id: "MBR-3920", name: "Lamin Touray",   role: "Host",      host: "—",             status: "active",   residency: "Verified",   joined: "Jun 2022" },
  { id: "MBR-3931", name: "Isatou Barry",   role: "Tenant",    host: "Ousman Drammeh",status: "suspended",residency: "Disputed",   joined: "Feb 2025" },
  { id: "MBR-3940", name: "Mariama Sowe",   role: "Host",      host: "—",             status: "active",   residency: "Verified",   joined: "Nov 2021" },
];

const STATUS_STYLE = {
  active:    "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  pending:   "text-amber-400 bg-amber-500/10 border-amber-500/20",
  suspended: "text-red-400 bg-red-500/10 border-red-500/20",
};
const RESIDENCY_STYLE = {
  Verified:   "text-emerald-400",
  Unverified: "text-amber-400",
  Disputed:   "text-red-400",
};

export default function AdminMembers() {
  return (
    <HQWingShell wingLabel="Admin Area" navItems={ADMIN_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Admin Area</p>
          <h1 className="text-xl font-serif font-semibold text-gray-100">Member Registry</h1>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Total Members"  value="1,284" trend="+12 this month" trendUp={true} />
          <MetricCard label="Active Hosts"   value="393"   trend="Stable" trendUp={null} />
          <MetricCard label="Active Tenants" value="891"   trend="+9 this month" trendUp={true} />
          <MetricCard label="Pending Review" value="47"    trend="8 new today" trendUp={false} />
        </div>

        {/* Host / Tenant relationships */}
        <div>
          <SectionHeader title="Host / Tenant Relationships" subtitle="Active residency pairings" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
            {[
              { host: "Ousman Drammeh", tenant: "Fatou Camara",  unit: "Lot 14, Kololi",   status: "active" },
              { host: "Mariama Sowe",   tenant: "Binta Jallow",  unit: "Apt 3B, Bakau",    status: "pending" },
              { host: "Lamin Touray",   tenant: "—",              unit: "Lot 22, Serrekunda", status: "vacant" },
            ].map((r) => (
              <div key={r.host + r.unit} className="p-4 rounded-xl border border-white/8 bg-white/3">
                <div className="flex justify-between items-start mb-2">
                  <span className="text-xs font-mono text-gray-600">{r.unit}</span>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                    r.status === "active"  ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" :
                    r.status === "pending" ? "text-amber-400 bg-amber-500/10 border-amber-500/20" :
                                             "text-gray-500 bg-white/5 border-white/10"
                  }`}>{r.status}</span>
                </div>
                <p className="text-sm text-gray-200"><span className="text-gray-500">Host:</span> {r.host}</p>
                <p className="text-sm text-gray-200"><span className="text-gray-500">Tenant:</span> {r.tenant}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Member registry table */}
        <div>
          <SectionHeader title="Member Registry" subtitle="All registered members" />
          <div className="overflow-x-auto rounded-xl border border-white/8">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/8 bg-white/3">
                  {["ID", "Name", "Role", "Host / Partner", "Residency", "Joined", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {MEMBERS.map((m) => (
                  <tr key={m.id} className="hover:bg-white/3 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-gray-600">{m.id}</td>
                    <td className="px-4 py-3 text-gray-200 font-medium">{m.name}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{m.role}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{m.host}</td>
                    <td className={`px-4 py-3 text-xs font-mono ${RESIDENCY_STYLE[m.residency]}`}>{m.residency}</td>
                    <td className="px-4 py-3 text-xs text-gray-600 font-mono">{m.joined}</td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${STATUS_STYLE[m.status]}`}>
                        {m.status}
                      </span>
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
