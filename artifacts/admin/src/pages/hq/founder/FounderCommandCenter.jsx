/**
 * Founder Command Center (FCC)
 *
 * Authority:   ABOVE HQ — sovereign apex layer
 * Access:      THROUGH HQ — only via the hidden access point in Admin Dashboard
 * Route:       /hq/founder
 * Protection:  requireFounder (backend) + Founder-only render guard (frontend)
 *
 * This page is invisible to Admin, Staff, Members, and the public.
 * It is non-discoverable: no nav entry, no sidebar link, no sitemap entry.
 */
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import { apiClient } from "../../../shared/utils/apiClient";
import MetricCard from "../../../components/hq/MetricCard";
import SectionHeader from "../../../components/hq/SectionHeader";

function fmtCents(cents) {
  if (cents == null) return "—";
  return (Math.abs(cents) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

const SEV_STYLE = {
  critical: "text-red-400 border-red-500/30",
  high:     "text-amber-400 border-amber-500/30",
  medium:   "text-yellow-400 border-yellow-500/30",
  low:      "text-gray-500 border-white/10",
};

export default function FounderCommandCenter() {
  const { user } = useAuth();

  // Guard: only Founders may render this page
  if (user && user.role !== "founder") {
    return (
      <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border border-red-500/30 bg-red-500/5 flex items-center justify-center mx-auto">
            <span className="text-red-400 text-lg">⊘</span>
          </div>
          <p className="text-sm font-mono text-red-500">Access Restricted</p>
          <Link to="/hq/admin" className="text-xs text-gray-600 hover:text-gray-400 transition-colors">← Return to Admin</Link>
        </div>
      </div>
    );
  }

  const [treasury,     setTreasury]     = useState(null);
  const [risk,         setRisk]         = useState(null);
  const [settlements,  setSettlements]  = useState(null);
  const [loading,      setLoading]      = useState(true);
  const [processing,   setProcessing]   = useState(null);
  const [feedback,     setFeedback]     = useState(null);

  // Allocation form
  const [alloc, setAlloc] = useState({ sourceType: "usd_reserve", destType: "gmd_operational", amountCents: "", description: "" });
  const [adj,   setAdj]   = useState({ accountType: "usd_reserve", amountCents: "", description: "", direction: "credit" });

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const [t, r, s] = await Promise.all([
        apiClient("treasury/overview"),
        apiClient("treasury/risk/events"),
        apiClient("treasury/settlements"),
      ]);
      setTreasury(t);
      setRisk(r);
      setSettlements(s);
    } catch (e) {
      /* silent — each section will show its own error state */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const post = async (endpoint, body, label) => {
    try {
      setProcessing(label);
      setFeedback(null);
      const result = await apiClient(endpoint, "POST", body ?? {});
      setFeedback({ ok: true, msg: typeof result?.message === "string" ? result.message : `${label} completed.` });
      loadAll();
    } catch (e) {
      setFeedback({ ok: false, msg: e.message });
    } finally {
      setProcessing(null);
    }
  };

  const handleAllocate = async (e) => {
    e.preventDefault();
    await post("treasury/allocate", {
      sourceType:  alloc.sourceType,
      destType:    alloc.destType,
      amountCents: Math.round(parseFloat(alloc.amountCents) * 100),
      description: alloc.description,
    }, "Allocate");
    setAlloc({ sourceType: "usd_reserve", destType: "gmd_operational", amountCents: "", description: "" });
  };

  const handleAdjust = async (e) => {
    e.preventDefault();
    await post("treasury/adjust", {
      accountType: adj.accountType,
      amountCents: Math.round(parseFloat(adj.amountCents) * 100),
      description: adj.description,
      direction:   adj.direction,
    }, "Adjust");
    setAdj({ accountType: "usd_reserve", amountCents: "", description: "", direction: "credit" });
  };

  const handleBatchSettle = async () => {
    if (!window.confirm("Run batch settlement? This will mark all pending obligations as settled.")) return;
    await post("treasury/settle/batch", null, "Batch Settle");
  };

  const inputCls  = "w-full bg-white/5 border border-white/8 rounded-lg px-3 py-2 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-amber-500/40";
  const selectCls = "w-full bg-[#0a0a0b] border border-white/8 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-amber-500/40";
  const labelCls  = "text-[10px] font-mono text-gray-600 uppercase tracking-widest";

  const reservePct = treasury ? ((treasury.reserveRatio ?? 0) * 100).toFixed(1) : null;

  return (
    <div className="min-h-screen bg-[#070708]">

      {/* ── FCC Header ─────────────────────────────────────────────────────────── */}
      <header className="border-b border-amber-500/10 px-6 h-14 flex items-center gap-3">
        <Link
          to="/hq/admin"
          className="flex items-center gap-1.5 text-xs text-gray-600 hover:text-gray-400 transition-colors"
        >
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path d="M15 19l-7-7 7-7" />
          </svg>
          Admin Area
        </Link>
        <div className="w-px h-4 bg-white/8" />

        {/* FCC identity mark */}
        <div className="flex items-center gap-2.5">
          <div className="relative w-5 h-5 flex items-center justify-center">
            <div className="absolute inset-0 rounded bg-amber-500/10 border border-amber-500/25" />
            <svg className="relative w-3 h-3 text-amber-500" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5L12 1z" />
            </svg>
          </div>
          <div>
            <span className="text-[10px] font-mono text-amber-500/60 uppercase tracking-widest leading-none block">Classified</span>
            <span className="text-sm font-semibold text-gray-100 leading-none">Founder Command Center</span>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-3">
          <span className="text-[10px] font-mono text-amber-500/40 uppercase tracking-widest">
            {user?.email}
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-amber-500/20 text-amber-500/60 bg-amber-500/5">
            FOUNDER
          </span>
          <button
            onClick={loadAll}
            className="text-[10px] font-mono text-gray-700 hover:text-gray-400 border border-white/5 px-2 py-1 rounded transition-colors"
          >
            Refresh
          </button>
        </div>
      </header>

      {/* ── Thin gold sovereign line ──────────────────────────────────────────── */}
      <div className="h-px bg-gradient-to-r from-transparent via-amber-500/30 to-transparent" />

      {/* ── Main content ──────────────────────────────────────────────────────── */}
      <main className="max-w-5xl mx-auto px-6 py-8 space-y-10">

        {/* Identity */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[10px] font-mono text-amber-500/50 uppercase tracking-widest mb-1">
              Sovereign Layer · Restricted Access · {new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </p>
            <h1 className="text-2xl font-serif font-bold text-gray-100">
              Founder Command Center
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              Platform-wide governance, treasury control, and risk oversight. All actions here are audit-logged.
            </p>
          </div>
        </div>

        {/* Feedback banner */}
        {feedback && (
          <div className={`p-4 rounded-xl border text-sm font-mono ${
            feedback.ok
              ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-400"
              : "border-red-500/20 bg-red-500/5 text-red-400"
          }`}>
            {feedback.ok ? "✓ " : "✗ "}{feedback.msg}
          </div>
        )}

        {/* ── Platform Overview ──────────────────────────────────────────────── */}
        <section>
          <SectionHeader title="Platform Overview" subtitle="Live treasury, risk, and settlement aggregates" />
          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[0,1,2,3].map(i => <div key={i} className="h-28 rounded-xl border border-white/5 bg-white/2 animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard
                label="USD Reserves"
                value={`$${fmtCents(treasury?.usdBalanceCents)}`}
                trend="usd_reserve account"
                trendUp={null}
              />
              <MetricCard
                label="GMD Operational"
                value={`D ${fmtCents(treasury?.gmdBalanceCents)}`}
                trend="gmd_operational account"
                trendUp={null}
              />
              <MetricCard
                label="Reserve Ratio"
                value={reservePct != null ? `${reservePct}%` : "—"}
                trend={reservePct != null && parseFloat(reservePct) >= 25 ? "Healthy" : "Below target"}
                trendUp={reservePct != null && parseFloat(reservePct) >= 25}
              />
              <MetricCard
                label="Open Risk Events"
                value={risk?.aggregate?.open ?? "—"}
                trend={risk?.aggregate?.critical > 0 ? `${risk.aggregate.critical} critical` : "No critical"}
                trendUp={risk?.aggregate?.open === 0}
              />
            </div>
          )}

          {/* Settlement bar */}
          {settlements?.aggregate && (
            <div className="mt-4 flex items-center gap-4 p-4 rounded-xl border border-white/5 bg-white/2">
              <div className="flex-1">
                <p className="text-[10px] font-mono text-gray-600 uppercase tracking-widest mb-1">Settlement Pipeline</p>
                <div className="flex items-center gap-4 text-sm">
                  <span className="font-mono text-amber-400">{settlements.aggregate.pending} pending · D {fmtCents(settlements.aggregate.pendingCents)}</span>
                  <span className="text-gray-700">·</span>
                  <span className="text-gray-500">{settlements.aggregate.settled} settled</span>
                  {settlements.aggregate.overdue > 0 && (
                    <>
                      <span className="text-gray-700">·</span>
                      <span className="text-red-400">{settlements.aggregate.overdue} overdue</span>
                    </>
                  )}
                </div>
              </div>
              <button
                onClick={handleBatchSettle}
                disabled={processing === "Batch Settle" || settlements.aggregate.pending === 0}
                className="text-[10px] font-mono text-amber-500 hover:text-amber-400 border border-amber-500/25 hover:border-amber-500/40 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-40"
              >
                {processing === "Batch Settle" ? "Running…" : "Run Batch Settlement →"}
              </button>
            </div>
          )}
        </section>

        {/* ── Treasury Control ───────────────────────────────────────────────── */}
        <section>
          <SectionHeader title="Treasury Control" subtitle="Fund allocation and balance adjustment — Founder exclusive" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

            {/* Allocate */}
            <form onSubmit={handleAllocate} className="p-6 rounded-xl border border-white/8 bg-white/2 space-y-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Allocate Funds</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className={labelCls}>From</label>
                  <select value={alloc.sourceType} onChange={e => setAlloc({...alloc, sourceType: e.target.value})} className={selectCls}>
                    <option value="usd_reserve">USD Reserve</option>
                    <option value="gmd_operational">GMD Operational</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className={labelCls}>To</label>
                  <select value={alloc.destType} onChange={e => setAlloc({...alloc, destType: e.target.value})} className={selectCls}>
                    <option value="gmd_operational">GMD Operational</option>
                    <option value="usd_reserve">USD Reserve</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className={labelCls}>Amount</label>
                <input type="number" min="0.01" step="0.01" placeholder="0.00" value={alloc.amountCents} onChange={e => setAlloc({...alloc, amountCents: e.target.value})} className={inputCls} required />
              </div>
              <div className="space-y-1">
                <label className={labelCls}>Memo</label>
                <input type="text" placeholder="Revenue redistribution…" value={alloc.description} onChange={e => setAlloc({...alloc, description: e.target.value})} className={inputCls} required />
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={!!processing} className="text-[10px] font-mono text-amber-500 hover:text-amber-400 border border-amber-500/25 px-4 py-1.5 rounded-lg transition-colors disabled:opacity-50">
                  {processing === "Allocate" ? "Processing…" : "Allocate →"}
                </button>
              </div>
            </form>

            {/* Adjust */}
            <form onSubmit={handleAdjust} className="p-6 rounded-xl border border-white/8 bg-white/2 space-y-4">
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Manual Adjustment</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className={labelCls}>Account</label>
                  <select value={adj.accountType} onChange={e => setAdj({...adj, accountType: e.target.value})} className={selectCls}>
                    <option value="usd_reserve">USD Reserve</option>
                    <option value="gmd_operational">GMD Operational</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className={labelCls}>Direction</label>
                  <select value={adj.direction} onChange={e => setAdj({...adj, direction: e.target.value})} className={selectCls}>
                    <option value="credit">Credit (+)</option>
                    <option value="debit">Debit (−)</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <label className={labelCls}>Amount</label>
                <input type="number" min="0.01" step="0.01" placeholder="0.00" value={adj.amountCents} onChange={e => setAdj({...adj, amountCents: e.target.value})} className={inputCls} required />
              </div>
              <div className="space-y-1">
                <label className={labelCls}>Reason</label>
                <input type="text" placeholder="Reconciliation memo…" value={adj.description} onChange={e => setAdj({...adj, description: e.target.value})} className={inputCls} required />
              </div>
              <div className="flex justify-end">
                <button type="submit" disabled={!!processing} className="text-[10px] font-mono text-amber-500 hover:text-amber-400 border border-amber-500/25 px-4 py-1.5 rounded-lg transition-colors disabled:opacity-50">
                  {processing === "Adjust" ? "Processing…" : "Apply →"}
                </button>
              </div>
            </form>
          </div>
        </section>

        {/* ── Open Risk Events ───────────────────────────────────────────────── */}
        <section>
          <SectionHeader title="Risk Command" subtitle="Active open events requiring Founder attention" />
          {loading ? (
            <div className="h-32 rounded-xl border border-white/5 bg-white/2 animate-pulse" />
          ) : !risk?.events?.filter(e => e.status !== "resolved").length ? (
            <div className="py-8 text-center text-sm text-gray-700 border border-white/5 rounded-xl font-mono">
              No open or monitoring risk events.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/8">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/8 bg-white/2">
                    {["Date","Severity","Category","Description","Status","Action"].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-[10px] font-mono text-gray-600 uppercase tracking-widest">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {risk.events.filter(e => e.status !== "resolved").map((ev) => (
                    <tr key={ev.id} className="hover:bg-white/2 transition-colors">
                      <td className="px-4 py-3 text-[10px] font-mono text-gray-700">
                        {new Date(ev.createdAt).toLocaleDateString("en-GB", { day:"numeric", month:"short" })}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`text-[10px] font-mono border px-1.5 py-0.5 rounded ${SEV_STYLE[ev.severity] ?? SEV_STYLE.low}`}>{ev.severity}</span>
                      </td>
                      <td className="px-4 py-3 text-[10px] text-gray-500 capitalize">{ev.category}</td>
                      <td className="px-4 py-3 text-gray-400 max-w-[200px] truncate" title={ev.description}>{ev.description}</td>
                      <td className="px-4 py-3 text-[10px] font-mono text-gray-500 capitalize">{ev.status}</td>
                      <td className="px-4 py-3">
                        <button
                          disabled={!!processing}
                          onClick={() => post(`treasury/risk/resolve/${ev.id}`, null, `resolve-${ev.id}`)}
                          className="text-[10px] font-mono text-emerald-500 hover:text-emerald-400 border border-emerald-500/20 px-2 py-1 rounded transition-colors disabled:opacity-40"
                        >
                          {processing === `resolve-${ev.id}` ? "…" : "Resolve"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* ── Accounts snapshot ──────────────────────────────────────────────── */}
        {treasury?.accounts?.length > 0 && (
          <section>
            <SectionHeader title="Institutional Accounts" subtitle="All treasury accounts — live balances" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {treasury.accounts.map((acc) => (
                <div key={acc.id} className="p-5 rounded-xl border border-white/8 bg-white/2">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-200">{acc.name}</p>
                      <p className="text-[10px] font-mono text-gray-600 uppercase mt-0.5">{acc.type}</p>
                    </div>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-white/8 text-gray-600">{acc.currency}</span>
                  </div>
                  <p className="text-2xl font-mono font-semibold text-gray-100">
                    {acc.currency === "USD" ? "$" : "D "}{fmtCents(acc.balanceCents)}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ── Governance footer ─────────────────────────────────────────────── */}
        <section className="border-t border-white/5 pt-6">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-mono text-gray-700 uppercase tracking-widest">
              Founder Command Center · All actions are audit-logged with timestamp, IP, and session ID
            </p>
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500/40 animate-pulse" />
              <span className="text-[10px] font-mono text-amber-500/40">ACTIVE SESSION</span>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}
