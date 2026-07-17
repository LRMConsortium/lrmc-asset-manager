import { useDashboard } from "../context/DashboardContext";
import StatCard from "../components/dashboard/StatCard";
import StatGrid from "../components/dashboard/StatGrid";
import SectionHeader from "../components/dashboard/SectionHeader";
import RevenueChart from "../components/dashboard/RevenueChart";

function centsToGMD(cents: number) {
  return (cents / 100).toLocaleString("en-GM", {
    style: "currency",
    currency: "GMD",
    maximumFractionDigits: 0,
  });
}

export default function AdminDashboardPage() {
  const { data, loading, error, refresh } = useDashboard();

  if (loading) {
    return (
      <div className="p-8 text-gray-400 text-sm animate-pulse">
        Loading HQ Dashboard…
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8">
        <p className="text-red-400 mb-3">{error}</p>
        <button
          onClick={refresh}
          className="text-sm text-blue-400 underline hover:text-blue-300"
        >
          Retry
        </button>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-gray-500 text-sm">
        No dashboard data available.
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-10 text-white min-h-screen bg-gray-950">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">HQ Dashboard</h1>
          <p className="text-sm text-gray-400 mt-0.5">
            Platform-wide metrics at a glance
          </p>
        </div>
        <button
          onClick={refresh}
          className="text-xs text-blue-400 border border-blue-800 rounded-lg px-3 py-1.5 hover:bg-blue-900/30 transition"
        >
          Refresh
        </button>
      </div>

      {/* Members */}
      <section>
        <SectionHeader
          title="Members"
          description="Platform membership statistics"
        />
        <StatGrid cols={3}>
          <StatCard
            title="Total Members"
            value={data.members.totalMembers.toLocaleString()}
          />
          <StatCard
            title="Active Members"
            value={data.members.activeMembers.toLocaleString()}
            trend="up"
          />
          <StatCard
            title="Pending Review"
            value={data.members.pendingMembers.toLocaleString()}
            trend={data.members.pendingMembers > 0 ? "down" : "neutral"}
          />
        </StatGrid>
      </section>

      {/* Finance */}
      <section>
        <SectionHeader
          title="Finance"
          description="Treasury and revenue overview"
        />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <StatGrid cols={2}>
            <StatCard
              title="Total Revenue"
              value={centsToGMD(data.finance.totalRevenueCents)}
            />
            <StatCard
              title="Last 30 Days"
              value={centsToGMD(data.finance.revenueLast30DaysCents)}
              trend="up"
            />
            <StatCard
              title="Outstanding Balances"
              value={centsToGMD(data.finance.outstandingBalancesCents)}
              trend={data.finance.outstandingBalancesCents > 0 ? "down" : "neutral"}
            />
          </StatGrid>
          <RevenueChart
            totalCents={data.finance.totalRevenueCents}
            last30DaysCents={data.finance.revenueLast30DaysCents}
            outstandingCents={data.finance.outstandingBalancesCents}
          />
        </div>
      </section>

      {/* Ususu */}
      <section>
        <SectionHeader
          title="Ususu"
          description="Cooperative savings cycles"
        />
        <StatGrid cols={3}>
          <StatCard
            title="Active Cycles"
            value={data.ususu.activeCycles.toLocaleString()}
          />
          <StatCard
            title="Total Contributors"
            value={data.ususu.totalContributors.toLocaleString()}
          />
          <StatCard
            title="Pool Value"
            value={centsToGMD(data.ususu.totalPoolValueCents)}
            trend="up"
          />
        </StatGrid>
      </section>

      {/* Marketplace */}
      <section>
        <SectionHeader
          title="Marketplace"
          description="Listings and advertising activity"
        />
        <StatGrid cols={3}>
          <StatCard
            title="Active Listings"
            value={data.marketplace.activeListings.toLocaleString()}
          />
          <StatCard
            title="Pending Approvals"
            value={data.marketplace.pendingApprovals.toLocaleString()}
            trend={data.marketplace.pendingApprovals > 0 ? "down" : "neutral"}
          />
          <StatCard
            title="Total Advertisers"
            value={data.marketplace.totalAdvertisers.toLocaleString()}
          />
        </StatGrid>
      </section>

      {/* System Health */}
      <section>
        <SectionHeader title="System Health" description="Errors and deployment status" />
        <StatGrid cols={2}>
          <StatCard
            title="Errors (Last 24h)"
            value={data.system.errorCountLast24h.toLocaleString()}
            trend={data.system.errorCountLast24h > 0 ? "down" : "neutral"}
          />
          <StatCard
            title="Last Deployment"
            value={
              data.system.lastDeploymentTimestamp
                ? new Date(data.system.lastDeploymentTimestamp).toLocaleString()
                : "—"
            }
          />
        </StatGrid>
      </section>
    </div>
  );
}
