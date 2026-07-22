import { useEffect, useState } from "react";
import HQWingShell from "../pages/hq/HQWingShell";
import { ADMIN_NAV } from "../pages/hq/admin/_nav";
import { apiClient } from "../shared/utils/apiClient";

// ── helpers ──────────────────────────────────────────────────────────────────

function fmt(date) {
  if (!date) return "—";
  return new Date(date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function statusStyle(status) {
  return {
    active:    "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    pending:   "text-amber-400   bg-amber-500/10   border-amber-500/20",
    suspended: "text-red-400     bg-red-500/10     border-red-500/20",
    rejected:  "text-red-400     bg-red-500/10     border-red-500/20",
  }[status] ?? "text-gray-400 bg-white/5 border-white/10";
}

function kycStyle(status) {
  return {
    approved:      "text-emerald-400",
    pending:       "text-amber-400",
    not_submitted: "text-gray-500",
    rejected:      "text-red-400",
  }[status] ?? "text-gray-500";
}

function kycLabel(status) {
  return {
    approved:      "Approved",
    pending:       "Pending",
    not_submitted: "Not submitted",
    rejected:      "Rejected",
  }[status] ?? status;
}

// ── component ─────────────────────────────────────────────────────────────────

export default function ClientDashboard() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [search,  setSearch]  = useState("");

  useEffect(() => {
    apiClient("memberships")
      .then(setMembers)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const active    = members.filter((m) => m.status === "active").length;
  const pending   = members.filter((m) => m.status === "pending").length;
  const suspended = members.filter((m) => m.status === "suspended" || m.status === "rejected").length;
  const kycPending = members.filter((m) => m.kycStatus === "pending").length;

  const filtered = members.filter((m) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      String(m.id).includes(q) ||
      (m.type ?? "").toLowerCase().includes(q) ||
      (m.status ?? "").toLowerCase().includes(q) ||
      (m.kycStatus ?? "").toLowerCase().includes(q)
    );
  });

  return (
    <HQWingShell wingLabel="Members Area" navItems={ADMIN_NAV} mode="admin">
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Header */}
        <div>
          <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">HQ · Members</p>
          <h1 className="text-xl font-serif font-semibold text-gray-100">Member Registry</h1>
          <p className="text-sm text-gray-500 mt-1">All registered members, KYC status, and membership standing.</p>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: "Total Members",  value: loading ? "…" : members.length, sub: "All registrations" },
            { label: "Active",         value: loading ? "…" : active,          sub: "Paid & approved",    color: "text-emerald-400" },
            { label: "Pending",        value: loading ? "…" : pending,         sub: "Awaiting review",    color: "text-amber-400" },
            { label: "KYC Review",     value: loading ? "…" : kycPending,      sub: "Docs under review",  color: "text-blue-400" },
          ].map((m) => (
            <div key={m.label} className="p-4 rounded-xl border border-white/8 bg-white/3">
              <p className="text-xs font-mono text-gray-600 uppercase tracking-wider mb-2">{m.label}</p>
              <p className={`text-2xl font-bold ${m.color ?? "text-gray-100"}`}>{m.value}</p>
              <p className="text-xs text-gray-600 mt-1">{m.sub}</p>
            </div>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            Could not load member data: {error}
          </div>
        )}

        {/* Search + table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-4">
            <p className="text-xs font-mono text-gray-600 uppercase tracking-widest">All Members</p>
            <input
              type="text"
              placeholder="Search by ID, type, or status…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-amber-500/40 w-64"
            />
          </div>

          <div className="overflow-x-auto rounded-xl border border-white/8">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/8 bg-white/3">
                  {["Member ID", "Type", "Payment", "KYC Status", "Joined", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {loading && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-600">Loading members…</td>
                  </tr>
                )}
                {!loading && filtered.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-sm text-gray-600">
                      {search ? "No members match your search." : "No members registered yet."}
                    </td>
                  </tr>
                )}
                {filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-white/3 transition-colors">
                    <td className="px-4 py-3 text-xs font-mono text-gray-500">
                      LRMC-{String(m.id).padStart(4, "0")}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-300 capitalize">
                      {(m.type ?? "—").replace(/_/g, " ")}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                        m.paymentStatus === "paid"
                          ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
                          : "text-amber-400 bg-amber-500/10 border-amber-500/20"
                      }`}>
                        {m.paymentStatus ?? "—"}
                      </span>
                    </td>
                    <td className={`px-4 py-3 text-xs font-mono ${kycStyle(m.kycStatus)}`}>
                      {kycLabel(m.kycStatus)}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600 font-mono">
                      {fmt(m.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${statusStyle(m.status)}`}>
                        {m.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {!loading && members.length > 0 && suspended > 0 && (
            <p className="text-xs text-gray-600 font-mono">
              {suspended} member{suspended > 1 ? "s" : ""} suspended or rejected — review in Compliance.
            </p>
          )}
        </div>

      </div>
    </HQWingShell>
  );
}
