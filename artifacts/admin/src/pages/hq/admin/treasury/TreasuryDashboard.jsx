import { useState, useEffect } from "react";
import HQWingShell from "../../HQWingShell";
import MetricCard from "../../../../components/hq/MetricCard";
import SectionHeader from "../../../../components/hq/SectionHeader";
import { TREASURY_NAV } from "./_nav";
import { apiClient } from "../../../../shared/utils/apiClient";
import { useAuth } from "../../../../context/AuthContext";

function fmtCents(cents) {
  if (cents == null) return "—";
  const abs = Math.abs(cents);
  const fmt = (abs / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (cents < 0 ? "-" : "") + fmt;
}

const TX_TYPE_COLOR = {
  deposit:     "text-emerald-400",
  fee_revenue: "text-emerald-400",
  withdrawal:  "text-red-400",
  payout:      "text-red-400",
  settlement:  "text-blue-400",
  refund:      "text-amber-400",
};

export default function TreasuryDashboard() {
  const { user } = useAuth();
  const isFounder = user?.role === "founder";

  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const load = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await apiClient("treasury/overview");
      setData(res);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const reservePct = data ? ((data.reserveRatio ?? 0) * 100).toFixed(1) : "—";

  return (
    <HQWingShell wingLabel="Treasury Engine" navItems={TREASURY_NAV}>
      <div className="max-w-5xl mx-auto space-y-8">

        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-mono text-gray-600 uppercase tracking-widest mb-1">Treasury Engine</p>
            <h1 className="text-xl font-serif font-semibold text-gray-100">Financial Overview</h1>
          </div>
          <button
            onClick={load}
            className="text-xs font-mono text-gray-600 hover:text-gray-300 border border-white/8 px-3 py-1.5 rounded-lg transition-colors"
          >
            Refresh
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/5 text-red-400 text-sm">
            Failed to load treasury data: {error}
          </div>
        )}

        {/* Metric cards */}
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[0,1,2,3].map(i => (
              <div key={i} className="h-28 rounded-xl border border-white/5 bg-white/3 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              label="USD Reserves"
              value={`$${fmtCents(data?.usdBalanceCents)}`}
              trend="USD reserve account"
              trendUp={null}
            />
            <MetricCard
              label="GMD Operational"
              value={`D ${fmtCents(data?.gmdBalanceCents)}`}
              trend="GMD operational account"
              trendUp={null}
            />
            <MetricCard
              label="Reserve Ratio"
              value={`${reservePct}%`}
              trend={parseFloat(reservePct) >= 25 ? "Healthy" : "Below target"}
              trendUp={parseFloat(reservePct) >= 25}
            />
            <MetricCard
              label="Open Risk"
              value={data?.openRiskEvents ?? 0}
              trend={data?.openRiskEvents > 0 ? "Requires attention" : "All clear"}
              trendUp={data?.openRiskEvents === 0}
            />
          </div>
        )}

        {/* Pending settlements banner */}
        {data?.pendingSettlementsCents > 0 && (
          <div className="flex items-center justify-between p-4 rounded-xl border border-amber-500/20 bg-amber-500/5">
            <div>
              <p className="text-xs font-mono text-amber-500 uppercase tracking-widest">Pending Settlements</p>
              <p className="text-lg font-mono text-amber-400 mt-0.5">
                D {fmtCents(data.pendingSettlementsCents)}
              </p>
            </div>
            {isFounder && (
              <a href="/hq/admin/treasury/settlement" className="text-xs font-mono text-amber-500 hover:text-amber-400 border border-amber-500/30 px-3 py-1.5 rounded-lg transition-colors">
                Review →
              </a>
            )}
          </div>
        )}

        {/* Accounts */}
        {data?.accounts?.length > 0 && (
          <div>
            <SectionHeader title="Treasury Accounts" subtitle="All institutional accounts" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.accounts.map((acc) => (
                <div key={acc.id} className="p-5 rounded-xl border border-white/8 bg-white/3">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-200">{acc.name}</p>
                      <p className="text-[10px] font-mono text-gray-600 uppercase mt-0.5">{acc.type}</p>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-white/10 text-gray-500">
                      {acc.currency}
                    </span>
                  </div>
                  <p className="text-xl font-mono font-semibold text-gray-100">
                    {acc.currency === "USD" ? "$" : "D "}{fmtCents(acc.balanceCents)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent transactions */}
        <div>
          <SectionHeader
            title="Recent Transactions"
            subtitle="Last 10 ledger entries"
          />
          {loading ? (
            <div className="h-48 rounded-xl border border-white/5 bg-white/3 animate-pulse" />
          ) : !data?.recentTransactions?.length ? (
            <div className="py-10 text-center text-sm text-gray-600 border border-white/5 rounded-xl">
              No transactions yet.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-white/8">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/8 bg-white/3">
                    {["Date", "Type", "Amount", "Description"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-xs font-mono text-gray-600 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {data.recentTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-white/3 transition-colors">
                      <td className="px-4 py-3 text-xs font-mono text-gray-600">
                        {new Date(tx.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      <td className="px-4 py-3">
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded border border-white/10 text-gray-400 uppercase">
                          {tx.type.replace("_", " ")}
                        </span>
                      </td>
                      <td className={`px-4 py-3 text-xs font-mono font-semibold ${TX_TYPE_COLOR[tx.type] ?? "text-gray-300"}`}>
                        {["withdrawal","payout"].includes(tx.type) ? "-" : "+"}D {fmtCents(tx.amountCents)}
                      </td>
                      <td className="px-4 py-3 text-gray-400 max-w-[240px] truncate" title={tx.description}>
                        {tx.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Founder quick controls */}
        {isFounder && (
          <div>
            <SectionHeader title="Founder Controls" subtitle="Executive-level treasury actions" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { label: "Allocate Funds",    href: "/hq/admin/treasury/allocation", desc: "Move funds between accounts or revenue pools", action: "Open" },
                { label: "Run Batch Settle",  href: "/hq/admin/treasury/settlement", desc: "Trigger a full settlement cycle for all pending obligations", action: "Open" },
                { label: "Review Risk",       href: "/hq/admin/treasury/risk",       desc: "Oversee open risk events and staff flags", action: "Open" },
              ].map((c) => (
                <div key={c.label} className="p-5 rounded-xl border border-white/8 bg-white/3 flex flex-col gap-3">
                  <div>
                    <p className="text-sm font-semibold text-gray-200">{c.label}</p>
                    <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{c.desc}</p>
                  </div>
                  <a
                    href={c.href}
                    className="mt-auto self-start text-xs font-mono text-amber-500 hover:text-amber-400 border border-amber-500/30 hover:border-amber-400/50 px-3 py-1.5 rounded-lg transition-colors"
                  >
                    {c.action} →
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </HQWingShell>
  );
}
