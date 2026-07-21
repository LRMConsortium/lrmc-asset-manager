import { useState, useEffect } from "react";
import HQWingShell from "../../HQWingShell";
import SectionHeader from "../../../../components/hq/SectionHeader";
import MetricCard from "../../../../components/hq/MetricCard";
import { BACKOFFICE_TREASURY_NAV } from "./_nav";
import { apiClient } from "../../../../shared/utils/apiClient";

function fmtCents(cents) {
  return (Math.abs(cents ?? 0) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export default function BackofficeTreasury() {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const load = async () => {
    try {
      setLoading(true); setError(null);
      const res = await apiClient("treasury/overview");
      setData(res);
    } catch (e) { setError(e.message); }
    finally     { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  return (
    <HQWingShell wingLabel="Back Office" navItems={BACKOFFICE_TREASURY_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">
        <div>
          <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Back Office · Read Only</p>
          <h1 className="text-xl font-serif font-semibold text-gray-100">Treasury Overview</h1>
        </div>

        {error && (
          <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/5 text-red-400 text-sm">{error}</div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[0,1,2,3].map(i => <div key={i} className="h-28 rounded-xl border border-white/5 bg-white/3 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard label="USD Reserves"     value={`$${fmtCents(data?.usdBalanceCents)}`}         trend="USD reserve"         trendUp={null} />
            <MetricCard label="GMD Operational"  value={`D ${fmtCents(data?.gmdBalanceCents)}`}         trend="GMD operational"     trendUp={null} />
            <MetricCard label="Open Risk Events" value={data?.openRiskEvents ?? 0}                      trend={data?.openRiskEvents > 0 ? "Flagged" : "Clear"} trendUp={data?.openRiskEvents === 0} />
            <MetricCard label="Pending Settlements" value={`D ${fmtCents(data?.pendingSettlementsCents)}`} trend="Awaiting clearance" trendUp={null} />
          </div>
        )}

        {/* Accounts */}
        {data?.accounts?.length > 0 && (
          <div>
            <SectionHeader title="Institutional Accounts" subtitle="Read-only balance view" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.accounts.map((acc) => (
                <div key={acc.id} className="p-5 rounded-xl border border-white/8 bg-white/3">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-200">{acc.name}</p>
                      <p className="text-[10px] font-mono text-gray-600 uppercase mt-0.5">{acc.type}</p>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-white/10 text-gray-500">{acc.currency}</span>
                  </div>
                  <p className="text-xl font-mono font-semibold text-gray-100">
                    {acc.currency === "USD" ? "$" : "D "}{fmtCents(acc.balanceCents)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent ledger (read-only) */}
        {data?.recentTransactions?.length > 0 && (
          <div>
            <SectionHeader title="Recent Transactions" subtitle="Last 10 entries — read only" />
            <div className="overflow-x-auto rounded-xl border border-white/8">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/8 bg-white/3">
                    {["Date","Type","Amount","Description"].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.recentTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-white/3 transition-colors">
                      <td className="px-4 py-3 text-xs font-mono text-gray-600 whitespace-nowrap">
                        {new Date(tx.createdAt).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric" })}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-white/10 text-gray-400 uppercase">{tx.type.replace("_"," ")}</span>
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-gray-300">D {fmtCents(tx.amountCents)}</td>
                      <td className="px-4 py-3 text-gray-500 max-w-[240px] truncate" title={tx.description}>{tx.description}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="p-4 rounded-xl border border-white/5 bg-white/2 text-xs text-gray-700 font-mono">
          Read-only treasury view. To take action on risk events or settlements, use the links in the left navigation.
          Full controls are available in Admin Area only.
        </div>
      </div>
    </HQWingShell>
  );
}
