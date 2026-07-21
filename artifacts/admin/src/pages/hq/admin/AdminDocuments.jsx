import HQWingShell from "../HQWingShell";
import SectionHeader from "../../../components/hq/SectionHeader";
import MetricCard from "../../../components/hq/MetricCard";
import DocumentTable from "../../../components/hq/DocumentTable";
import { ADMIN_NAV } from "./_nav";

const ESCALATED = [
  { id: 1, name: "Tenancy Agreement — Fatou Camara",   type: "Contract",    status: "escalated", date: "19 Jul 2026", owner: "MBR-3871" },
  { id: 2, name: "KYC — Binta Jallow (expired)",       type: "Identity",    status: "escalated", date: "17 Jul 2026", owner: "MBR-3900" },
  { id: 3, name: "Lease Override Request — Lot 14",    type: "Legal",       status: "escalated", date: "15 Jul 2026", owner: "Staff: A. Ceesay" },
];

const ALL_DOCS = [
  { id: 4, name: "Host Registration — Ousman Drammeh", type: "Onboarding",  status: "approved",  date: "10 Jul 2026", owner: "MBR-3872" },
  { id: 5, name: "Residency Certificate — Lamin Touray",type: "Certificate",status: "approved",  date: "08 Jul 2026", owner: "MBR-3920" },
  { id: 6, name: "Income Verification — Isatou Barry",  type: "Financial",  status: "rejected",  date: "05 Jul 2026", owner: "MBR-3931" },
  { id: 7, name: "Tenancy Renewal — Mariama Sowe",     type: "Contract",    status: "pending",   date: "20 Jul 2026", owner: "MBR-3940" },
  { id: 8, name: "AML Disclosure — Batch 22",          type: "Compliance",  status: "processing",date: "21 Jul 2026", owner: "Finance Ops" },
];

export default function AdminDocuments() {
  return (
    <HQWingShell wingLabel="Admin Area" navItems={ADMIN_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Admin Area</p>
          <h1 className="text-xl font-serif font-semibold text-gray-100">Document Review Centre</h1>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Escalated"  value="3"  trend="Requires override" trendUp={false} />
          <MetricCard label="Pending"    value="34" trend="+8 since yesterday" trendUp={false} />
          <MetricCard label="Approved"   value="286"trend="This month" trendUp={true} />
          <MetricCard label="Rejected"   value="12" trend="This month" trendUp={null} />
        </div>

        {/* Staff escalations requiring executive action */}
        <div>
          <SectionHeader
            title="Staff Escalations"
            subtitle="Documents escalated for executive override"
          />
          <DocumentTable
            documents={ESCALATED}
            onView={(d) => console.log("View", d)}
            onAction={(d) => console.log("Override", d)}
            actionLabel="Override"
          />
        </div>

        {/* Executive overrides panel */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Approve All Escalated", desc: "Grant executive approval to all 3 escalated documents", action: "Approve All", color: "emerald" },
            { label: "Reject & Return",       desc: "Return escalated documents to staff with rejection notes", action: "Reject All", color: "red" },
            { label: "Request Legal Review",  desc: "Flag escalated documents for external legal counsel", action: "Flag for Legal", color: "amber" },
          ].map((o) => (
            <div key={o.label} className="p-5 rounded-xl border border-white/8 bg-white/3 flex flex-col gap-3">
              <div>
                <p className="text-sm font-semibold text-gray-200">{o.label}</p>
                <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{o.desc}</p>
              </div>
              <button className={`mt-auto self-start text-xs font-mono transition-colors border px-3 py-1.5 rounded-lg ${
                o.color === "emerald" ? "text-emerald-500 hover:text-emerald-400 border-emerald-500/30 hover:border-emerald-400/50" :
                o.color === "red"     ? "text-red-500 hover:text-red-400 border-red-500/30 hover:border-red-400/50" :
                                        "text-amber-500 hover:text-amber-400 border-amber-500/30 hover:border-amber-400/50"
              }`}>
                {o.action}
              </button>
            </div>
          ))}
        </div>

        {/* Full document queue */}
        <div>
          <SectionHeader title="All Documents" subtitle="Recent submissions across all members" />
          <DocumentTable
            documents={ALL_DOCS}
            onView={(d) => console.log("View", d)}
            onAction={(d) => console.log("Action", d)}
            actionLabel="Review"
          />
        </div>
      </div>
    </HQWingShell>
  );
}
