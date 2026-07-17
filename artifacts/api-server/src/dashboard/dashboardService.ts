import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

export interface DashboardSummary {
  members: {
    totalMembers: number;
    activeMembers: number;
    pendingMembers: number;
  };
  finance: {
    totalRevenueCents: number;
    revenueLast30DaysCents: number;
    outstandingBalancesCents: number;
  };
  ususu: {
    activeCycles: number;
    totalContributors: number;
    totalPoolValueCents: number;
  };
  marketplace: {
    activeListings: number;
    pendingApprovals: number;
    totalAdvertisers: number;
  };
  system: {
    errorCountLast24h: number;
    lastDeploymentTimestamp: string | null;
  };
}

export async function getMemberStats() {
  const [total, active, pending] = await Promise.all([
    db.execute(sql`SELECT COUNT(*)::int AS count FROM memberships`),
    db.execute(
      sql`SELECT COUNT(*)::int AS count FROM memberships WHERE status = 'active'`
    ),
    db.execute(
      sql`SELECT COUNT(*)::int AS count FROM memberships WHERE status = 'pending'`
    ),
  ]);

  return {
    totalMembers: Number((total.rows[0] as any).count),
    activeMembers: Number((active.rows[0] as any).count),
    pendingMembers: Number((pending.rows[0] as any).count),
  };
}

export async function getFinanceStats() {
  const [totalRevenue, revenueLast30Days, outstanding] = await Promise.all([
    db.execute(
      sql`SELECT COALESCE(SUM(amount_cents), 0)::bigint AS total
          FROM treasury_transactions
          WHERE type = 'deposit'`
    ),
    db.execute(
      sql`SELECT COALESCE(SUM(amount_cents), 0)::bigint AS total
          FROM treasury_transactions
          WHERE type = 'deposit'
            AND created_at >= NOW() - INTERVAL '30 days'`
    ),
    db.execute(
      sql`SELECT COALESCE(SUM(fee_paid_cents), 0)::bigint AS total
          FROM memberships
          WHERE payment_status = 'unpaid'`
    ),
  ]);

  return {
    totalRevenueCents: Number((totalRevenue.rows[0] as any).total),
    revenueLast30DaysCents: Number((revenueLast30Days.rows[0] as any).total),
    outstandingBalancesCents: Number((outstanding.rows[0] as any).total),
  };
}

export async function getUsusuStats() {
  // Proxy via memberships with type 'ususu_driver' — no dedicated ususu table
  const [active, pool] = await Promise.all([
    db.execute(
      sql`SELECT COUNT(*)::int AS count FROM memberships
          WHERE type = 'ususu_driver' AND status = 'active'`
    ),
    db.execute(
      sql`SELECT COALESCE(SUM(fee_paid_cents), 0)::bigint AS total,
                 COUNT(*)::int AS contributors
          FROM memberships
          WHERE type = 'ususu_driver'`
    ),
  ]);

  return {
    activeCycles: Number((active.rows[0] as any).count),
    totalContributors: Number((pool.rows[0] as any).contributors),
    totalPoolValueCents: Number((pool.rows[0] as any).total),
  };
}

export async function getMarketplaceStats() {
  const [listings, approvals, advertisers] = await Promise.all([
    db.execute(
      sql`SELECT COUNT(*)::int AS count FROM marketplace_listings
          WHERE status = 'active'`
    ),
    db.execute(
      sql`SELECT COUNT(*)::int AS count FROM ads WHERE status = 'pending'`
    ),
    db.execute(
      sql`SELECT COUNT(DISTINCT advertiser_id)::int AS count FROM ads`
    ),
  ]);

  return {
    activeListings: Number((listings.rows[0] as any).count),
    pendingApprovals: Number((approvals.rows[0] as any).count),
    totalAdvertisers: Number((advertisers.rows[0] as any).count),
  };
}

export async function getSystemStats() {
  const errors = await db.execute(
    sql`SELECT COUNT(*)::int AS count FROM risk_events
        WHERE created_at >= NOW() - INTERVAL '24 hours'`
  );

  return {
    errorCountLast24h: Number((errors.rows[0] as any).count),
    lastDeploymentTimestamp: null as string | null,
  };
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const [members, finance, ususu, marketplace, system] = await Promise.all([
    getMemberStats(),
    getFinanceStats(),
    getUsusuStats(),
    getMarketplaceStats(),
    getSystemStats(),
  ]);

  return { members, finance, ususu, marketplace, system };
}
