import { useState, useEffect } from "react";
import HQWingShell from "../../HQWingShell";
import SectionHeader from "../../../../components/hq/SectionHeader";
import { TREASURY_NAV } from "./_nav";
import { apiClient } from "../../../../shared/utils/apiClient";

function fmtCents(cents) {
  if (cents == null) return "—";
  return (Math.abs(cents) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const TX_COLORS = {
  deposit:     "text-emerald-400",
  fee_revenue: "text-emerald-400",
  withdrawal:  "text-red-400",
  payout:      "text-red-400",
  settlement:  "text-blue-400",
  refund:      "text-amber-400",
};

const TYPES = ["all", "deposit", "withdrawal", "settlement", "fee_revenue", "payout", "refund"];

export default function TreasuryLedger() {
  const [ledger,  setLedger]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [typeFilter, setType] = useState("all");
  const [search,  setSearch]  = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiClient(`treasury/ledger${typeFilter !== "all" ? `?type=${typeFilter}` : ""}`);
      setLedger(res.ledger ?? []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [typeFilter]);

  const filtered = ledger.filter((tx) =>
    tx.description.toLowerCase().includes(search.toLowerCase())
  );

  const totalIn  = filtered.filter(t => ["deposit","fee_revenue"].includes(t.type)).reduce((s,t) => s + t.amountCents, 0);
  const totalOut = filtered.filter(t => ["withdrawal","payout"].includes(t.type)).reduce((s,t) => s + t.amountCents, 0);

  return (
    <HQWingShell wingLabel="Treasury Engine" navItems={TREASURY_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Treasury Engine</p>
            <h1 className="text-xl font-serif font-semibold text-gray-100">Transaction Ledger</h1>
          </div>
          <button onClick={load} className="text-xs font-mono text-gray-600 hover:text-gray-300 border border-white/8 px-3 py-1.5 rounded-lg transition-colors">
            Refresh
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/5 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Summary row */}
        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-white/8 bg-white/3">
            <p className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-1">Transactions</p>
            <p className="text-xl font-mono text-gray-200">{filtered.length}</p>
          </div>
          <div className="p-4 rounded-xl border border-white/8 bg-white/3">
            <p className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-1">Total In</p>
            <p className="text-xl font-mono text-emerald-400">D {fmtCents(totalIn)}</p>
          </div>
          <div className="p-4 rounded-xl border border-white/8 bg-white/3">
            <p className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-1">Total Out</p>
            <p className="text-xl font-mono text-red-400">D {fmtCents(totalOut)}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 items-center">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search descriptions…"
            className="bg-white/5 border border-white/8 rounded-lg px-3 py-2 text-sm text-gray-300 placeholder-gray-600 focus:outline-none focus:border-amber-500/50 w-64"
          />
          <div className="flex gap-1">
            {TYPES.map((t) => (
              <button
                key={t}
                onClick={() => setType(t)}
                className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors ${
                  typeFilter === t
                    ? "border-amber-500/50 text-amber-400 bg-amber-500/10"
                    : "border-white/8 text-gray-600 hover:text-gray-300 hover:border-white/15"
                }`}
              >
                {t === "all" ? "All" : t.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>

        {/* Ledger table */}
        <div>
          <SectionHeader title="Ledger Entries" subtitle={`Showing ${filtered.length} of ${ledger.length} transactions`} />
          {loading ? (
            <div className="h-64 rounded-xl border border-white/5 bg-white/3 animate-pulse" />
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center text-sm text-gray-600 border border-white/5 rounded-xl">
              No transactions match your filters.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/8">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/8 bg-white/3">
                    {["#", "Date", "Type", "Amount", "Description"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {filtered.map((tx) => (
                    <tr key={tx.id} className="hover:bg-white/3 transition-colors">
                      <td className="px-4 py-3 text-xs font-mono text-gray-700">#{tx.id}</td>
                      <td className="px-4 py-3 text-xs font-mono text-gray-600 whitespace-nowrap">
                        {new Date(tx.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-white/10 text-gray-400 uppercase">
                          {tx.type.replace("_", " ")}
                        </span>
                      </td>
                      <td className={`px-4 py-3 text-xs font-mono font-semibold ${TX_COLORS[tx.type] ?? "text-gray-300"}`}>
                        {["withdrawal","payout"].includes(tx.type) ? "-" : "+"}D {fmtCents(tx.amountCents)}
                      </td>
                      <td className="px-4 py-3 text-gray-400 max-w-[280px] truncate" title={tx.description}>
                        {tx.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </HQWingShell>
  );
}
