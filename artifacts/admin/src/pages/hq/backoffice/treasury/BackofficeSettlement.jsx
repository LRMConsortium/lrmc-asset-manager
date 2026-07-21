import { useState, useEffect } from "react";
import HQWingShell from "../../HQWingShell";
import SectionHeader from "../../../../components/hq/SectionHeader";
import { BACKOFFICE_TREASURY_NAV } from "./_nav";
import { apiClient } from "../../../../shared/utils/apiClient";

function fmtCents(cents) {
  return (Math.abs(cents ?? 0) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const STATUS_STYLE = {
  pending: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  settled: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  overdue: "text-red-400 bg-red-500/10 border-red-500/20",
};

export default function BackofficeSettlement() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const load = async () => {
    try {
      setLoading(true); setError(null);
      const res = await apiClient("treasury/settlements");
      setData(res);
    } catch (e) { setError(e.message); }
    finally     { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const agg = data?.aggregate;

  return (
    <HQWingShell wingLabel="Back Office" navItems={BACKOFFICE_TREASURY_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Back Office · Read Only</p>
          <h1 className="text-xl font-serif font-semibold text-gray-100">Settlement Status</h1>
        </div>

        {error && <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/5 text-red-400 text-sm">{error}</div>}

        {agg && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl border border-white/8 bg-white/3">
              <p className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-1">Total</p>
              <p className="text-xl font-mono text-gray-200">{agg.total}</p>
            </div>
            <div className="p-4 rounded-xl border border-white/8 bg-white/3">
              <p className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-1">Pending</p>
              <p className="text-xl font-mono text-amber-400">{agg.pending}</p>
              <p className="text-[10px] font-mono text-gray-700 mt-1">D {fmtCents(agg.pendingCents)}</p>
            </div>
            <div className="p-4 rounded-xl border border-white/8 bg-white/3">
              <p className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-1">Settled</p>
              <p className="text-xl font-mono text-emerald-400">{agg.settled}</p>
            </div>
            <div className="p-4 rounded-xl border border-white/8 bg-white/3">
              <p className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-1">Overdue</p>
              <p className={`text-xl font-mono ${agg.overdue > 0 ? "text-red-400" : "text-gray-600"}`}>{agg.overdue}</p>
            </div>
          </div>
        )}

        <div>
          <SectionHeader title="Settlement Obligations" subtitle="Read-only — contact Admin to settle" />
          {loading ? (
            <div className="h-48 rounded-xl border border-white/5 bg-white/3 animate-pulse" />
          ) : !data?.settlements?.length ? (
            <div className="py-16 text-center text-sm text-gray-600 border border-white/5 rounded-xl">No settlement obligations on record.</div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/8">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/8 bg-white/3">
                    {["#","Description","Due Date","Amount","Status"].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.settlements.map((s) => (
                    <tr key={s.id} className="hover:bg-white/3 transition-colors">
                      <td className="px-4 py-3 text-xs font-mono text-gray-700">#{s.id}</td>
                      <td className="px-4 py-3 text-gray-400 max-w-[220px] truncate" title={s.description}>{s.description}</td>
                      <td className={`px-4 py-3 text-xs font-mono ${s.status === "overdue" ? "text-red-400" : "text-gray-600"}`}>{s.dueDate}</td>
                      <td className="px-4 py-3 text-xs font-mono text-amber-400">D {fmtCents(s.amountCents)}</td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${STATUS_STYLE[s.status] ?? STATUS_STYLE.pending}`}>{s.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="p-4 rounded-xl border border-white/5 bg-white/2 text-xs text-gray-700 font-mono">
          Read-only settlement view. Settlement actions (manual or batch) require Admin or Founder access.
        </div>
      </div>
    </HQWingShell>
  );
}
