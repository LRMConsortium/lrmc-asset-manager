import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";
import { useRBAC } from "../rbac/useRBAC";
import { apiClient } from "../shared/utils/apiClient";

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

interface DashboardContextValue {
  data: DashboardSummary | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

const DashboardContext = createContext<DashboardContextValue>({
  data: null,
  loading: true,
  error: null,
  refresh: () => {},
});

export function DashboardProvider({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const { can, loading: rbacLoading } = useRBAC();

  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiClient("admin/dashboard/summary");
      setData(result);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load dashboard.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading || rbacLoading) return;
    if (!user || !can("view_admin_dashboard")) {
      setLoading(false);
      return;
    }
    fetchDashboard();
  }, [authLoading, rbacLoading, user, fetchDashboard]);

  return (
    <DashboardContext.Provider
      value={{ data, loading, error, refresh: fetchDashboard }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  return useContext(DashboardContext);
}
