import HQWingShell from "../HQWingShell";
import SectionHeader from "../../../components/hq/SectionHeader";
import MetricCard from "../../../components/hq/MetricCard";
import { BACKOFFICE_NAV } from "./_nav";

const NEW_INTAKES = [
  { id: "INT-081", name: "Binta Jallow",   type: "Tenant",  host: "Mariama Sowe",  submitted: "20 Jul 2026", residency: "Pending",  docs: "2/4" },
  { id: "INT-082", name: "Yaya Bojang",    type: "Host",    host: "—",             submitted: "21 Jul 2026", residency: "Pending",  docs: "1/3" },
  { id: "INT-083", name: "Adama Sanyang",  type: "Tenant",  host: "Lamin Touray",  submitted: "21 Jul 2026", residency: "Pending",  docs: "3/4" },
];

const STEPS = [
  "Submit application form",
  "Upload identity documents",
  "Host confirmation (tenants only)",
  "Residency site check",
  "Staff KYC review",
  "Executive approval",
  "Membership activated",
];

export default function BackofficeIntake() {
  return (
    <HQWingShell wingLabel="Back Office" navItems={BACKOFFICE_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Back Office</p>
          <h1 className="text-xl font-serif font-semibold text-gray-100">New Member Intake</h1>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="New Intakes"      value="8"  trend="3 submitted today" trendUp={null} />
          <MetricCard label="Awaiting Docs"    value="5"  trend="Incomplete packs" trendUp={false} />
          <MetricCard label="Host Confirmations" value="3" trend="Pending responses" trendUp={false} />
          <MetricCard label="Ready to Approve" value="2"  trend="Can proceed now" trendUp={true} />
        </div>

        {/* Intake process guide */}
        <div>
          <SectionHeader title="Intake Process" subtitle="Standard onboarding checklist" />
          <ol className="relative border-l border-white/10 ml-3 space-y-4">
            {STEPS.map((s, i) => (
              <li key={s} className="pl-6">
                <div className="absolute -left-1.5 mt-1 w-3 h-3 rounded-full border border-white/20 bg-[#0a0a0b] flex items-center justify-center">
                  <div className={`w-1.5 h-1.5 rounded-full ${i <= 2 ? "bg-amber-500" : "bg-white/20"}`} />
                </div>
                <p className={`text-sm ${i <= 2 ? "text-gray-300" : "text-gray-600"}`}>{s}</p>
              </li>
            ))}
          </ol>
        </div>

        {/* Active intake queue */}
        <div>
          <SectionHeader title="Active Intake Queue" subtitle="Applications currently in progress" />
          <div className="overflow-x-auto rounded-xl border border-white/8">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/8 bg-white/3">
                  {["Ref", "Applicant", "Type", "Host / Partner", "Docs", "Residency", "Submitted", ""].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {NEW_INTAKES.map((r) => (
                  <tr key={r.id} className="hover:bg-white/3 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-gray-600">{r.id}</td>
                    <td className="px-4 py-3 text-gray-200 font-medium">{r.name}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{r.type}</td>
                    <td className="px-4 py-3 text-xs text-gray-500">{r.host}</td>
                    <td className="px-4 py-3 text-xs font-mono text-amber-400">{r.docs}</td>
                    <td className="px-4 py-3 text-xs font-mono text-amber-400">{r.residency}</td>
                    <td className="px-4 py-3 text-xs font-mono text-gray-600">{r.submitted}</td>
                    <td className="px-4 py-3">
                      <button className="text-xs text-amber-500 hover:text-amber-400 transition-colors font-mono">
                        Process →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Host confirmation panel */}
        <div>
          <SectionHeader title="Host Confirmation" subtitle="Hosts yet to confirm tenant applications" />
          <div className="space-y-3">
            {[
              { host: "Mariama Sowe",  tenant: "Binta Jallow",  unit: "Apt 3B, Bakau",     sent: "20 Jul" },
              { host: "Lamin Touray",  tenant: "Adama Sanyang", unit: "Lot 22, Serrekunda", sent: "21 Jul" },
            ].map((r) => (
              <div key={r.host + r.tenant} className="flex items-center gap-4 px-4 py-3 rounded-xl border border-amber-500/15 bg-amber-500/5">
                <div className="flex-1">
                  <p className="text-sm text-gray-300">
                    <span className="text-amber-400">{r.host}</span>
                    {" "} confirming {" "}
                    <span className="text-gray-200">{r.tenant}</span>
                    {" "} for {" "}
                    <span className="text-gray-400">{r.unit}</span>
                  </p>
                  <p className="text-xs font-mono text-gray-700 mt-0.5">Sent {r.sent} · No response yet</p>
                </div>
                <button className="text-xs text-amber-500 hover:text-amber-400 transition-colors font-mono border border-amber-500/30 px-3 py-1.5 rounded-lg">
                  Resend
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </HQWingShell>
  );
}
