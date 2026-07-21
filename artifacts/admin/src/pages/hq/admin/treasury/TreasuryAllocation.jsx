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

export default function TreasuryAllocation() {
  const { user } = useAuth();
  const isFounder = user?.role === "founder";

  const [overview,  setOverview]  = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [submitting, setSubmit]   = useState(false);
  const [feedback,  setFeedback]  = useState(null);

  // Allocation form
  const [alloc, setAlloc] = useState({ sourceType: "usd_reserve", destType: "gmd_operational", amountCents: "", description: "" });
  // Adjust form
  const [adj,   setAdj]   = useState({ accountType: "usd_reserve", amountCents: "", description: "", direction: "credit" });

  const load = async () => {
    try {
      setLoading(true);
      const res = await apiClient("treasury/overview");
      setOverview(res);
    } catch (_) {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleAllocate = async (e) => {
    e.preventDefault();
    if (!isFounder) return;
    try {
      setSubmit(true);
      setFeedback(null);
      await apiClient("treasury/allocate", "POST", {
        sourceType:  alloc.sourceType,
        destType:    alloc.destType,
        amountCents: Math.round(parseFloat(alloc.amountCents) * 100),
        description: alloc.description,
      });
      setFeedback({ ok: true, msg: "Funds allocated successfully." });
      setAlloc({ sourceType: "usd_reserve", destType: "gmd_operational", amountCents: "", description: "" });
      load();
    } catch (e) {
      setFeedback({ ok: false, msg: e.message });
    } finally {
      setSubmit(false);
    }
  };

  const handleAdjust = async (e) => {
    e.preventDefault();
    if (!isFounder) return;
    try {
      setSubmit(true);
      setFeedback(null);
      await apiClient("treasury/adjust", "POST", {
        accountType: adj.accountType,
        amountCents: Math.round(parseFloat(adj.amountCents) * 100),
        description: adj.description,
        direction:   adj.direction,
      });
      setFeedback({ ok: true, msg: `Balance ${adj.direction}ed successfully.` });
      setAdj({ accountType: "usd_reserve", amountCents: "", description: "", direction: "credit" });
      load();
    } catch (e) {
      setFeedback({ ok: false, msg: e.message });
    } finally {
      setSubmit(false);
    }
  };

  const inputCls = "w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-amber-500/50";
  const selectCls = "w-full bg-[#0a0a0b] border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-200 focus:outline-none focus:border-amber-500/50";
  const labelCls = "text-xs font-mono text-gray-500 uppercase tracking-wider";

  return (
    <HQWingShell wingLabel="Treasury Engine" navItems={TREASURY_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Treasury Engine · Founder</p>
          <h1 className="text-xl font-serif font-semibold text-gray-100">Fund Allocation & Adjustment</h1>
        </div>

        {!isFounder && (
          <div className="p-6 rounded-xl border border-amber-500/20 bg-amber-500/5 text-amber-400 text-sm">
            Allocation controls are restricted to Founder role only. You can view balances but cannot make changes.
          </div>
        )}

        {/* Balances */}
        <div className="grid grid-cols-2 gap-4">
          <MetricCard
            label="USD Reserves"
            value={loading ? "…" : `$${fmtCents(overview?.usdBalanceCents)}`}
            trend="usd_reserve account"
            trendUp={null}
          />
          <MetricCard
            label="GMD Operational"
            value={loading ? "…" : `D ${fmtCents(overview?.gmdBalanceCents)}`}
            trend="gmd_operational account"
            trendUp={null}
          />
        </div>

        {feedback && (
          <div className={`p-4 rounded-xl border text-sm ${feedback.ok ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-400" : "border-red-500/30 bg-red-500/5 text-red-400"}`}>
            {feedback.msg}
          </div>
        )}

        {/* Allocation form */}
        <div>
          <SectionHeader title="Allocate Funds" subtitle="Move funds between treasury accounts" />
          <form onSubmit={handleAllocate} className="p-6 rounded-xl border border-white/8 bg-white/2 space-y-5">
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className={labelCls}>From Account</label>
                <select value={alloc.sourceType} onChange={e => setAlloc({...alloc, sourceType: e.target.value})} className={selectCls} disabled={!isFounder}>
                  <option value="usd_reserve">USD Reserve</option>
                  <option value="gmd_operational">GMD Operational</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className={labelCls}>To Account</label>
                <select value={alloc.destType} onChange={e => setAlloc({...alloc, destType: e.target.value})} className={selectCls} disabled={!isFounder}>
                  <option value="gmd_operational">GMD Operational</option>
                  <option value="usd_reserve">USD Reserve</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className={labelCls}>Amount (in account currency)</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={alloc.amountCents}
                  onChange={e => setAlloc({...alloc, amountCents: e.target.value})}
                  className={inputCls}
                  disabled={!isFounder}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <label className={labelCls}>Description / Memo</label>
                <input
                  type="text"
                  placeholder="Revenue redistribution Q3…"
                  value={alloc.description}
                  onChange={e => setAlloc({...alloc, description: e.target.value})}
                  className={inputCls}
                  disabled={!isFounder}
                  required
                />
              </div>
            </div>
            {isFounder && (
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="text-xs font-mono text-amber-500 hover:text-amber-400 border border-amber-500/30 hover:border-amber-400/50 px-5 py-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  {submitting ? "Processing…" : "Allocate Funds →"}
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Adjust form */}
        <div>
          <SectionHeader title="Manual Adjustment" subtitle="Credit or debit a specific account balance (reconciliation)" />
          <form onSubmit={handleAdjust} className="p-6 rounded-xl border border-white/8 bg-white/2 space-y-5">
            <div className="grid grid-cols-3 gap-5">
              <div className="space-y-1.5">
                <label className={labelCls}>Account</label>
                <select value={adj.accountType} onChange={e => setAdj({...adj, accountType: e.target.value})} className={selectCls} disabled={!isFounder}>
                  <option value="usd_reserve">USD Reserve</option>
                  <option value="gmd_operational">GMD Operational</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className={labelCls}>Direction</label>
                <select value={adj.direction} onChange={e => setAdj({...adj, direction: e.target.value})} className={selectCls} disabled={!isFounder}>
                  <option value="credit">Credit (+)</option>
                  <option value="debit">Debit (−)</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className={labelCls}>Amount</label>
                <input
                  type="number" min="0.01" step="0.01" placeholder="0.00"
                  value={adj.amountCents}
                  onChange={e => setAdj({...adj, amountCents: e.target.value})}
                  className={inputCls}
                  disabled={!isFounder}
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className={labelCls}>Reason / Memo</label>
              <input
                type="text" placeholder="Reconciliation — missing deposit…"
                value={adj.description}
                onChange={e => setAdj({...adj, description: e.target.value})}
                className={inputCls}
                disabled={!isFounder}
                required
              />
            </div>
            {isFounder && (
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="text-xs font-mono text-amber-500 hover:text-amber-400 border border-amber-500/30 hover:border-amber-400/50 px-5 py-2 rounded-lg transition-colors disabled:opacity-50"
                >
                  {submitting ? "Processing…" : "Apply Adjustment →"}
                </button>
              </div>
            )}
          </form>
        </div>
      </div>
    </HQWingShell>
  );
}
