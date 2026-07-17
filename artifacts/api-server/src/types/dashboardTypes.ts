export interface MemberStats {
  totalMembers: number;
  activeMembers: number;
  pendingMembers: number;
}

export interface FinanceStats {
  totalRevenueCents: number;
  revenueLast30DaysCents: number;
  outstandingBalancesCents: number;
}

export interface UsusuStats {
  activeCycles: number;
  totalContributors: number;
  totalPoolValueCents: number;
}

export interface MarketplaceStats {
  activeListings: number;
  pendingApprovals: number;
  totalAdvertisers: number;
}

export interface SystemStats {
  errorCountLast24h: number;
  lastDeploymentTimestamp: string | null;
}

export interface DashboardSummary {
  members: MemberStats;
  finance: FinanceStats;
  ususu: UsusuStats;
  marketplace: MarketplaceStats;
  system: SystemStats;
}
