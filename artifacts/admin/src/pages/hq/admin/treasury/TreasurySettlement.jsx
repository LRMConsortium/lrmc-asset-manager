import { useState, useEffect } from "react";
import HQWingShell from "../../HQWingShell";
import SectionHeader from "../../../../components/hq/SectionHeader";
import MetricCard from "../../../../components/hq/MetricCard";
import { TREASURY_NAV } from "./_nav";
import { apiClient } from "../../../../shared/utils/apiClient";
import { useAuth } from "../../../../context/AuthContext";

function fmtCents(cents) {
  return (Math.abs(cents ?? 0) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const STATUS_STYLE = {
  pending: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  settled: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  overdue: "text-red-400 bg-red-500/10 border-red-500/20",
};

export default function TreasurySettlement() {
  const { user }    = useAuth();
  const isFounder   = user?.role === "founder";
  const isAdmin     = ["admin","founder"].includes(user?.role);

  const [data,        setData]        = useState(null);
  const [loading,     setLoading]     = useState(true);
  const [error,       setError]       = useState(null);
  const [statusFilter, setFilter]     = useState("all");
  const [processing,  setProcessing]  = useState(null);
  const [batchResult, setBatchResult] = useState(null);

  const load = async () => {
    try {
      setLoading(true); setError(null);
      const res = await apiClient(`treasury/settlements${statusFilter !== "all" ? `?status=${statusFilter}` : ""}`);
      setData(res);
    } catch (e) { setError(e.message); }
    finally     { setLoading(false); }
  };

  useEffect(() => { load(); }, [statusFilter]);

  const manualSettle = async (id) => {
    try {
      setProcessing(id);
      await apiClient(`treasury/settle/manual/${id}`, "POST");
      load();
    } catch (e) { alert(e.message); }
    finally     { setProcessing(null); }
  };

  const batchSettle = async () => {
    if (!window.confirm("Run batch settlement? This will mark all pending obligations as settled.")) return;
    try {
      setProcessing("batch");
      const res = await apiClient("treasury/settle/batch", "POST");
      setBatchResult(res);
      load();
    } catch (e) { alert(e.message); }
    finally     { setProcessing(null); }
  };

  const agg = data?.aggregate;

  return (
    <HQWingShell wingLabel="Treasury Engine" navItems={TREASURY_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">

        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Treasury Engine</p>
            <h1 className="text-xl font-serif font-semibold text-gray-100">Settlement Pipeline</h1>
          </div>
          <div className="flex gap-2">
            {isFounder && (
              <button
                onClick={batchSettle}
                disabled={processing === "batch"}
                className="text-xs font-mono text-amber-500 hover:text-amber-400 border border-amber-500/30 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
              >
                {processing === "batch" ? "Running…" : "Run Batch Settlement"}
              </button>
            )}
            <button onClick={load} className="text-xs font-mono text-gray-600 hover:text-gray-300 border border-white/8 px-3 py-1.5 rounded-lg transition-colors">
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/5 text-red-400 text-sm">{error}</div>
        )}

        {batchResult && (
          <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5 text-emerald-400 text-sm">
            Batch complete — {batchResult.settled} obligation{batchResult.settled !== 1 ? "s" : ""} settled totalling D {fmtCents(batchResult.totalCents)}.
          </div>
        )}

        {/* Aggregate */}
        {agg && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard label="Total Obligations" value={agg.total}   trend="All time"          trendUp={null} />
            <MetricCard label="Pending"           value={agg.pending} trend={`D ${fmtCents(agg.pendingCents)}`} trendUp={agg.pending === 0} />
            <MetricCard label="Settled"           value={agg.settled} trend="All time"           trendUp={true} />
            <MetricCard label="Overdue"           value={agg.overdue} trend={agg.overdue > 0 ? "Urgent" : "None"} trendUp={agg.overdue === 0} />
          </div>
        )}

        {/* Status filters */}
        <div className="flex gap-1">
          {["all","pending","settled","overdue"].map((s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-3 py-1.5 text-xs font-mono rounded-lg border transition-colors capitalize ${
                statusFilter === s
                  ? "border-amber-500/50 text-amber-400 bg-amber-500/10"
                  : "border-white/8 text-gray-600 hover:text-gray-300"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Settlement table */}
        <div>
          <SectionHeader title="Settlement Obligations" subtitle="Outstanding member and vendor payouts" />
          {loading ? (
            <div className="h-48 rounded-xl border border-white/5 bg-white/3 animate-pulse" />
          ) : !data?.settlements?.length ? (
            <div className="py-16 text-center text-sm text-gray-600 border border-white/5 rounded-xl">
              No settlement obligations match your filter.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/8">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/8 bg-white/3">
                    {["#","Description","Due Date","Amount","Status","Action"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.settlements.map((s) => (
                    <tr key={s.id} className="hover:bg-white/3 transition-colors">
                      <td className="px-4 py-3 text-xs font-mono text-gray-700">#{s.id}</td>
                      <td className="px-4 py-3 text-gray-300 max-w-[200px] truncate" title={s.description}>{s.description}</td>
                      <td className={`px-4 py-3 text-xs font-mono ${s.status === "overdue" ? "text-red-400 font-semibold" : "text-gray-600"}`}>{s.dueDate}</td>
                      <td className="px-4 py-3 text-xs font-mono text-amber-400">D {fmtCents(s.amountCents)}</td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${STATUS_STYLE[s.status] ?? STATUS_STYLE.pending}`}>{s.status}</span>
                      </td>
                      <td className="px-4 py-3">
                        {isAdmin && s.status !== "settled" && (
                          <button
                            disabled={processing === s.id}
                            onClick={() => manualSettle(s.id)}
                            className="text-[10px] font-mono text-emerald-500 hover:text-emerald-400 border border-emerald-500/25 px-2 py-1 rounded transition-colors disabled:opacity-40"
                          >
                            {processing === s.id ? "…" : "Settle"}
                          </button>
                        )}
                        {s.status === "settled" && (
                          <span className="text-[10px] font-mono text-gray-700">Settled</span>
                        )}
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
