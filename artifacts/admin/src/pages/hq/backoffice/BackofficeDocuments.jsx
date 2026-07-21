import { useState } from "react";
import HQWingShell from "../HQWingShell";
import SectionHeader from "../../../components/hq/SectionHeader";
import DocumentTable from "../../../components/hq/DocumentTable";
import MetricCard from "../../../components/hq/MetricCard";
import { BACKOFFICE_NAV } from "./_nav";

const ALL_DOCS = [
  { id: 1, name: "KYC — Binta Jallow",             type: "Identity",   status: "pending",    date: "19 Jul 2026", owner: "MBR-3900" },
  { id: 2, name: "Tenancy Agreement — Fatou Camara",type: "Contract",   status: "escalated",  date: "19 Jul 2026", owner: "MBR-3871" },
  { id: 3, name: "Income Verification — Isatou Barry", type: "Financial", status: "rejected", date: "05 Jul 2026", owner: "MBR-3931" },
  { id: 4, name: "AML Disclosure — Batch 22",      type: "Compliance", status: "processing", date: "21 Jul 2026", owner: "Finance Ops" },
  { id: 5, name: "Host Reg — Ousman Drammeh",      type: "Onboarding", status: "approved",   date: "10 Jul 2026", owner: "MBR-3872" },
  { id: 6, name: "Residency Certificate — Lamin Touray", type: "Certificate", status: "approved", date: "08 Jul 2026", owner: "MBR-3920" },
  { id: 7, name: "Tenancy Renewal — Mariama Sowe", type: "Contract",   status: "pending",    date: "20 Jul 2026", owner: "MBR-3940" },
];

const STAFF_NOTES = [
  { doc: "KYC — Binta Jallow",    author: "A. Ceesay", note: "ID scan blurry — asked member to resubmit.", time: "19 Jul" },
  { doc: "Tenancy — Fatou Camara", author: "F. Jallow", note: "Lease term inconsistency on page 3. Escalated.", time: "19 Jul" },
];

export default function BackofficeDocuments() {
  const [activeTab, setActiveTab] = useState("pending");

  const filtered = activeTab === "all"
    ? ALL_DOCS
    : ALL_DOCS.filter((d) => d.status === activeTab);

  const TABS = [
    { key: "pending",    label: "Pending" },
    { key: "processing", label: "Processing" },
    { key: "escalated",  label: "Escalated" },
    { key: "all",        label: "All" },
  ];

  return (
    <HQWingShell wingLabel="Back Office" navItems={BACKOFFICE_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Back Office</p>
          <h1 className="text-xl font-serif font-semibold text-gray-100">Document Processing</h1>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard label="Pending"    value="9"  trend="4 KYC, 3 contracts" trendUp={null} />
          <MetricCard label="Processing" value="2"  trend="In review" trendUp={null} />
          <MetricCard label="Escalated"  value="2"  trend="Executive required" trendUp={false} />
          <MetricCard label="Approved"   value="286"trend="Month to date" trendUp={true} />
        </div>

        {/* Tab filter */}
        <div>
          <div className="flex gap-1 mb-5 border-b border-white/8">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`px-4 py-2.5 text-xs font-mono transition-colors border-b-2 -mb-px ${
                  activeTab === t.key
                    ? "border-amber-500 text-amber-400"
                    : "border-transparent text-gray-600 hover:text-gray-400"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <DocumentTable
            documents={filtered}
            onView={(d) => console.log("View", d)}
            onAction={(d) => console.log("Process", d)}
            actionLabel="Process"
            emptyMessage={`No ${activeTab === "all" ? "" : activeTab} documents.`}
          />
        </div>

        {/* Verification tools */}
        <div>
          <SectionHeader title="Verification Tools" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: "ID Verifier",       desc: "Run optical checks on uploaded identity documents" },
              { label: "Address Lookup",    desc: "Cross-reference postal address against national register" },
              { label: "Document Scanner",  desc: "Extract and validate text from scanned files" },
            ].map((t) => (
              <button
                key={t.label}
                className="text-left p-4 rounded-xl border border-white/8 bg-white/3 hover:bg-white/6 hover:border-white/15 transition-all"
              >
                <p className="text-sm font-semibold text-gray-200 mb-1">{t.label}</p>
                <p className="text-xs text-gray-600">{t.desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Staff notes */}
        <div>
          <SectionHeader title="Staff Notes" subtitle="Recent annotation activity" />
          <div className="rounded-xl border border-white/8 overflow-hidden">
            {STAFF_NOTES.map((n, i) => (
              <div
                key={n.doc}
                className={`p-4 ${i < STAFF_NOTES.length - 1 ? "border-b border-white/5" : ""}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono text-amber-500">{n.doc}</span>
                  <span className="text-gray-700">·</span>
                  <span className="text-xs font-mono text-gray-600">{n.author}</span>
                  <span className="text-gray-700">·</span>
                  <span className="text-xs font-mono text-gray-700">{n.time}</span>
                </div>
                <p className="text-sm text-gray-400">{n.note}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </HQWingShell>
  );
}
