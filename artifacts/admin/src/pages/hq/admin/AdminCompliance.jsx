import HQWingShell from "../HQWingShell";
import SectionHeader from "../../../components/hq/SectionHeader";
import MetricCard from "../../../components/hq/MetricCard";
import { ADMIN_NAV } from "./_nav";

const AUDIT_LOG = [
  { id: "AUD-1091", actor: "founder",       action: "Approved treasury override",        target: "STL-022",  time: "21 Jul 2026 · 09:14" },
  { id: "AUD-1090", actor: "admin",         action: "Rejected KYC document",             target: "MBR-3931", time: "21 Jul 2026 · 08:57" },
  { id: "AUD-1089", actor: "staff: Ceesay", action: "Escalated tenancy agreement",       target: "MBR-3871", time: "20 Jul 2026 · 17:32" },
  { id: "AUD-1088", actor: "system",        action: "Auto-flagged AML threshold breach", target: "RSK-044",  time: "20 Jul 2026 · 14:01" },
  { id: "AUD-1087", actor: "admin",         action: "Suspended member account",          target: "MBR-3931", time: "19 Jul 2026 · 11:22" },
];

const POLICIES = [
  { id: "POL-01", name: "KYC Refresh Period",            value: "12 months",  enforced: true  },
  { id: "POL-02", name: "Max Transaction Threshold",     value: "GMD 50,000", enforced: true  },
  { id: "POL-03", name: "AML Alert Lookback Window",     value: "90 days",    enforced: true  },
  { id: "POL-04", name: "Staff Access Review Cadence",   value: "Quarterly",  enforced: true  },
  { id: "POL-05", name: "Document Retention Period",     value: "7 years",    enforced: false },
];

// RBAC matrix: role → permissions
const RBAC_MATRIX = {
  founder:  ["view", "edit", "approve", "audit", "rbac", "delete"],
  admin:    ["view", "edit", "approve", "audit", "rbac"],
  staff:    ["view", "edit"],
  member:   ["view"],
  guest:    [],
};
const ALL_PERMS = ["view", "edit", "approve", "audit", "rbac", "delete"];

export default function AdminCompliance() {
  return (
    <HQWingShell wingLabel="Admin Area" navItems={ADMIN_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Admin Area</p>
          <h1 className="text-xl font-serif font-semibold text-gray-100">Compliance</h1>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Audit Events (7d)" value="49"  trend="Normal range" trendUp={null} />
          <MetricCard label="Policy Violations"  value="2"   trend="1 unresolved" trendUp={false} />
          <MetricCard label="Policies Active"    value="4/5" trend="1 unenforced" trendUp={null} />
          <MetricCard label="RBAC Roles"         value="5"   trend="Last updated: Jan 2026" trendUp={null} />
        </div>

        {/* Audit log */}
        <div>
          <SectionHeader title="Audit Log" subtitle="Recent platform-level events" />
          <div className="rounded-xl border border-white/8 overflow-hidden">
            {AUDIT_LOG.map((e, i) => (
              <div
                key={e.id}
                className={`flex items-start gap-4 px-4 py-3 ${i < AUDIT_LOG.length - 1 ? "border-b border-white/5" : ""} hover:bg-white/3 transition-colors`}
              >
                <span className="text-[10px] font-mono text-gray-700 mt-0.5 flex-shrink-0 w-20">{e.id}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-300 truncate">{e.action}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-gray-600 font-mono">{e.actor}</span>
                    <span className="text-gray-700">·</span>
                    <span className="text-xs text-gray-600 font-mono">{e.target}</span>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-gray-700 flex-shrink-0">{e.time}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Policy enforcement */}
        <div>
          <SectionHeader title="Policy Enforcement" subtitle="Platform compliance rules" />
          <div className="rounded-xl border border-white/8 overflow-hidden">
            {POLICIES.map((p, i) => (
              <div
                key={p.id}
                className={`flex items-center gap-4 px-4 py-3 ${i < POLICIES.length - 1 ? "border-b border-white/5" : ""}`}
              >
                <span className="text-[10px] font-mono text-gray-700 flex-shrink-0 w-16">{p.id}</span>
                <span className="flex-1 text-sm text-gray-300">{p.name}</span>
                <span className="text-xs font-mono text-gray-500">{p.value}</span>
                <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border flex-shrink-0 ${
                  p.enforced
                    ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                    : "text-amber-400 bg-amber-500/10 border-amber-500/20"
                }`}>
                  {p.enforced ? "Active" : "Pending"}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* RBAC matrix viewer */}
        <div>
          <SectionHeader title="RBAC Matrix" subtitle="Role → Permission assignments" />
          <div className="overflow-x-auto rounded-xl border border-white/8">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/8 bg-white/3">
                  <th className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider">Role</th>
                  {ALL_PERMS.map((p) => (
                    <th key={p} className="text-center px-3 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider">{p}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {Object.entries(RBAC_MATRIX).map(([role, perms]) => (
                  <tr key={role} className="hover:bg-white/3 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-gray-400">{role}</td>
                    {ALL_PERMS.map((p) => (
                      <td key={p} className="px-3 py-3 text-center">
                        {perms.includes(p) ? (
                          <span className="inline-block w-4 h-4 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 text-xs leading-4">✓</span>
                        ) : (
                          <span className="inline-block w-4 h-4 rounded-full bg-white/5 border border-white/10 text-gray-700 text-xs leading-4">·</span>
                        )}
                      </td>
                    ))}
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
