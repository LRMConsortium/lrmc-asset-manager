import { useState, useEffect } from "react";
import HQWingShell from "../../HQWingShell";
import SectionHeader from "../../../../components/hq/SectionHeader";
import { BACKOFFICE_TREASURY_NAV } from "./_nav";
import { apiClient } from "../../../../shared/utils/apiClient";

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

export default function BackofficeRisk() {
  const [data,      setData]     = useState(null);
  const [loading,   setLoading]  = useState(true);
  const [error,     setError]    = useState(null);
  const [showFlag,  setShowFlag] = useState(false);
  const [flag,      setFlag]     = useState({ severity: "medium", category: "fraud", description: "" });
  const [submitting, setSubmit]  = useState(false);

  const load = async () => {
    try {
      setLoading(true); setError(null);
      const res = await apiClient("treasury/risk/events");
      setData(res);
    } catch (e) { setError(e.message); }
    finally     { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const submitFlag = async (e) => {
    e.preventDefault();
    try {
      setSubmit(true);
      await apiClient("treasury/risk/flag", "POST", flag);
      setShowFlag(false);
      setFlag({ severity: "medium", category: "fraud", description: "" });
      load();
    } catch (e) { alert(e.message); }
    finally     { setSubmit(false); }
  };

  const selectCls = "w-full bg-[#0a0a0b] border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-amber-500/50";
  const inputCls  = "w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-amber-500/50";
  const labelCls  = "text-xs font-mono text-gray-500 uppercase tracking-wider";

  return (
    <HQWingShell wingLabel="Back Office" navItems={BACKOFFICE_TREASURY_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">

        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Back Office</p>
            <h1 className="text-xl font-serif font-semibold text-gray-100">Risk Events</h1>
          </div>
          <button
            onClick={() => setShowFlag(true)}
            className="text-xs font-mono text-red-500 hover:text-red-400 border border-red-500/30 px-3 py-1.5 rounded-lg transition-colors"
          >
            + Flag Risk Event
          </button>
        </div>

        {error && <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/5 text-red-400 text-sm">{error}</div>}

        {/* Open event count */}
        {data?.aggregate && (
          <div className="grid grid-cols-3 gap-4">
            <div className="p-4 rounded-xl border border-white/8 bg-white/3">
              <p className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-1">Open</p>
              <p className="text-xl font-mono text-blue-400">{data.aggregate.open}</p>
            </div>
            <div className="p-4 rounded-xl border border-white/8 bg-white/3">
              <p className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-1">Monitoring</p>
              <p className="text-xl font-mono text-amber-400">{data.aggregate.monitoring}</p>
            </div>
            <div className="p-4 rounded-xl border border-white/8 bg-white/3">
              <p className="text-[10px] font-mono text-gray-600 uppercase tracking-wider mb-1">Critical</p>
              <p className="text-xl font-mono text-red-400">{data.aggregate.critical}</p>
            </div>
          </div>
        )}

        <div>
          <SectionHeader title="Risk Event Log" subtitle="Staff can flag; admin resolves" />
          {loading ? (
            <div className="h-48 rounded-xl border border-white/5 bg-white/3 animate-pulse" />
          ) : !data?.events?.length ? (
            <div className="py-16 text-center text-sm text-gray-600 border border-white/5 rounded-xl">No risk events on record.</div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/8">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/8 bg-white/3">
                    {["Date","Severity","Category","Description","Status"].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.events.map((ev) => (
                    <tr key={ev.id} className="hover:bg-white/3 transition-colors">
                      <td className="px-4 py-3 text-xs font-mono text-gray-600 whitespace-nowrap">
                        {new Date(ev.createdAt).toLocaleDateString("en-GB", { day:"numeric", month:"short" })}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${SEV_STYLE[ev.severity]}`}>{ev.severity}</span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500 capitalize">{ev.category}</td>
                      <td className="px-4 py-3 text-gray-400 max-w-[240px] truncate" title={ev.description}>{ev.description}</td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${STATUS_STYLE[ev.status]}`}>{ev.status.replace("_"," ")}</span>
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
          <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center" onClick={(e) => { if (e.target === e.currentTarget) setShowFlag(false); }}>
            <form onSubmit={submitFlag} className="bg-[#111112] border border-white/10 rounded-2xl p-8 w-full max-w-md space-y-5">
              <div>
                <h2 className="text-base font-serif font-semibold text-gray-100">Flag Risk Event</h2>
                <p className="text-xs text-gray-600 mt-1">This will create an open risk event for admin review.</p>
              </div>
              <div className="space-y-1.5">
                <label className={labelCls}>Severity</label>
                <select value={flag.severity} onChange={e => setFlag({...flag, severity: e.target.value})} className={selectCls}>
                  {["low","medium","high","critical"].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase()+s.slice(1)}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className={labelCls}>Category</label>
                <select value={flag.category} onChange={e => setFlag({...flag, category: e.target.value})} className={selectCls}>
                  {["fraud","liquidity","compliance","volatility"].map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className={labelCls}>Description</label>
                <textarea rows={3} required minLength={5} placeholder="Describe the anomaly…" value={flag.description} onChange={e => setFlag({...flag, description: e.target.value})} className={inputCls + " resize-none"} />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setShowFlag(false)} className="text-xs font-mono text-gray-600 hover:text-gray-300 transition-colors">Cancel</button>
                <button type="submit" disabled={submitting} className="text-xs font-mono text-red-500 hover:text-red-400 border border-red-500/30 px-4 py-2 rounded-lg transition-colors disabled:opacity-50">
                  {submitting ? "Submitting…" : "Submit Flag"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </HQWingShell>
  );
}
