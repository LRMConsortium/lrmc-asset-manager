import { useState, useEffect } from "react";
import HQWingShell from "../../HQWingShell";
import SectionHeader from "../../../../components/hq/SectionHeader";
import MetricCard from "../../../../components/hq/MetricCard";
import { TREASURY_NAV } from "./_nav";
import { apiClient } from "../../../../shared/utils/apiClient";
import { useAuth } from "../../../../context/AuthContext";

const SEV_STYLE = {
  critical: "text-red-400 bg-red-500/10 border-red-500/25",
  high:     "text-amber-400 bg-amber-500/10 border-amber-500/25",
  medium:   "text-yellow-400 bg-yellow-500/10 border-yellow-500/25",
  low:      "text-gray-500 bg-white/5 border-white/10",
};
const STATUS_STYLE = {
  open:       "text-blue-400 bg-blue-500/10 border-blue-500/20",
  monitoring: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  resolved:   "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
};

export default function TreasuryRisk() {
  const { user } = useAuth();
  const isAdmin   = ["admin","founder"].includes(user?.role);
  const isStaff   = ["staff","admin","founder"].includes(user?.role);

  const [data,       setData]       = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [statusFilter, setFilter]   = useState("all");
  const [processing, setProcessing] = useState(null);
  const [showFlag,   setShowFlag]   = useState(false);
  const [flag,       setFlag]       = useState({ severity: "medium", category: "fraud", description: "" });

  const load = async () => {
    try {
      setLoading(true); setError(null);
      const res = await apiClient(`treasury/risk/events${statusFilter !== "all" ? `?status=${statusFilter}` : ""}`);
      setData(res);
    } catch (e) { setError(e.message); }
    finally     { setLoading(false); }
  };

  useEffect(() => { load(); }, [statusFilter]);

  const act = async (endpoint, id) => {
    try {
      setProcessing(id);
      await apiClient(endpoint, "POST");
      load();
    } catch (e) { alert(e.message); }
    finally     { setProcessing(null); }
  };

  const submitFlag = async (e) => {
    e.preventDefault();
    try {
      await apiClient("treasury/risk/flag", "POST", flag);
      setShowFlag(false);
      setFlag({ severity: "medium", category: "fraud", description: "" });
      load();
    } catch (e) { alert(e.message); }
  };

  const agg = data?.aggregate;

  const inputCls   = "w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-amber-500/50";
  const selectCls  = "w-full bg-[#0a0a0b] border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-amber-500/50";
  const labelCls   = "text-xs font-mono text-gray-500 uppercase tracking-wider";

  return (
    <HQWingShell wingLabel="Treasury Engine" navItems={TREASURY_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">

        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Treasury Engine</p>
            <h1 className="text-xl font-serif font-semibold text-gray-100">Risk Management</h1>
          </div>
          <div className="flex gap-2">
            {isStaff && (
              <button onClick={() => setShowFlag(true)} className="text-xs font-mono text-red-500 hover:text-red-400 border border-red-500/30 px-3 py-1.5 rounded-lg transition-colors">
                + Flag Event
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

        {/* Aggregate */}
        {agg && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard label="Open Events"  value={agg.open}      trend={agg.open > 0 ? "Needs action" : "All clear"} trendUp={agg.open === 0} />
            <MetricCard label="Monitoring"   value={agg.monitoring} trend="Under observation"  trendUp={null} />
            <MetricCard label="Critical Open" value={agg.critical} trend="Immediate attention" trendUp={agg.critical === 0} />
            <MetricCard label="Resolved"     value={agg.resolved}  trend="All time"            trendUp={true} />
          </div>
        )}

        {/* Status filters */}
        <div className="flex gap-1">
          {["all","open","monitoring","resolved"].map((s) => (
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

        {/* Events table */}
        <div>
          <SectionHeader title="Risk Events" subtitle="Flagged financial anomalies requiring review" />
          {loading ? (
            <div className="h-48 rounded-xl border border-white/5 bg-white/3 animate-pulse" />
          ) : !data?.events?.length ? (
            <div className="py-16 text-center text-sm text-gray-600 border border-white/5 rounded-xl">
              No risk events match your filter.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/8">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/8 bg-white/3">
                    {["#","Date","Severity","Category","Description","Status","Actions"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.events.map((ev) => (
                    <tr key={ev.id} className="hover:bg-white/3 transition-colors">
                      <td className="px-4 py-3 text-xs font-mono text-gray-700">#{ev.id}</td>
                      <td className="px-4 py-3 text-xs font-mono text-gray-600 whitespace-nowrap">
                        {new Date(ev.createdAt).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" })}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${SEV_STYLE[ev.severity] ?? SEV_STYLE.low}`}>{ev.severity}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400 capitalize">{ev.category}</td>
                      <td className="px-4 py-3 text-gray-400 max-w-[200px] truncate" title={ev.description}>{ev.description}</td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${STATUS_STYLE[ev.status] ?? STATUS_STYLE.open}`}>
                          {ev.status.replace("_"," ")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {isAdmin && ev.status !== "resolved" && (
                          <div className="flex gap-2">
                            {ev.status !== "monitoring" && (
                              <button
                                disabled={processing === ev.id}
                                onClick={() => act(`treasury/risk/monitor/${ev.id}`, ev.id)}
                                className="text-[10px] font-mono text-amber-500 hover:text-amber-400 border border-amber-500/25 px-2 py-1 rounded transition-colors disabled:opacity-40"
                              >
                                Monitor
                              </button>
                            )}
                            <button
                              disabled={processing === ev.id}
                              onClick={() => act(`treasury/risk/resolve/${ev.id}`, ev.id)}
                              className="text-[10px] font-mono text-emerald-500 hover:text-emerald-400 border border-emerald-500/25 px-2 py-1 rounded transition-colors disabled:opacity-40"
                            >
                              {processing === ev.id ? "…" : "Resolve"}
                            </button>
                          </div>
                        )}
                        {ev.status === "resolved" && (
                          <span className="text-[10px] font-mono text-gray-700">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Flag modal */}
        {showFlag && (
          <div
            className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center"
            onClick={(e) => { if (e.target === e.currentTarget) setShowFlag(false); }}
          >
            <form
              onSubmit={submitFlag}
              className="bg-[#111112] border border-white/10 rounded-2xl p-8 w-full max-w-md space-y-5"
            >
              <div>
                <h2 className="text-base font-serif font-semibold text-gray-100">Flag Risk Event</h2>
                <p className="text-xs text-gray-600 mt-1">Report a financial anomaly for admin review.</p>
              </div>
              <div className="space-y-1.5">
                <label className={labelCls}>Severity</label>
                <select value={flag.severity} onChange={e => setFlag({...flag, severity: e.target.value})} className={selectCls}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className={labelCls}>Category</label>
                <select value={flag.category} onChange={e => setFlag({...flag, category: e.target.value})} className={selectCls}>
                  <option value="fraud">Fraud</option>
                  <option value="liquidity">Liquidity</option>
                  <option value="compliance">Compliance</option>
                  <option value="volatility">Volatility</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className={labelCls}>Description</label>
                <textarea
                  rows={3}
                  required minLength={5}
                  placeholder="Describe the anomaly in detail…"
                  value={flag.description}
                  onChange={e => setFlag({...flag, description: e.target.value})}
                  className={inputCls + " resize-none"}
                />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowFlag(false)} className="text-xs font-mono text-gray-600 hover:text-gray-300 transition-colors">
                  Cancel
                </button>
                <button type="submit" className="text-xs font-mono text-red-500 hover:text-red-400 border border-red-500/30 px-4 py-2 rounded-lg transition-colors">
                  Submit Flag
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </HQWingShell>
  );
}
