import { createContext, useContext, useEffect, useState } from "react";
import {
  fetchAllAuditLogs,
  fetchAuditLogsByActor,
  fetchAuditLogsByTarget,
  fetchAuditLogsByAction,
  AuditLogEntry
} from "../api/rbacAuditClient";

interface AuditLogContextValue {
  auditLogs: AuditLogEntry[];
  loading: boolean;
  error: string | null;
  refreshAuditLogs: () => Promise<void>;
  filterByActor: (actorUserId: number) => Promise<void>;
  filterByTarget: (targetUserId: number) => Promise<void>;
  filterByAction: (action: string) => Promise<void>;
}

const AuditLogContext = createContext<AuditLogContextValue | undefined>(
  undefined
);

export function AuditLogProvider({ children }: { children: React.ReactNode }) {
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function refreshAuditLogs() {
    try {
      setLoading(true);
      const logs = await fetchAllAuditLogs();
      setAuditLogs(logs);
      setError(null);
    } catch (err) {
      setError("Failed to load audit logs");
    } finally {
      setLoading(false);
    }
  }

  async function filterByActor(actorUserId: number) {
    try {
      setLoading(true);
      const logs = await fetchAuditLogsByActor(actorUserId);
      setAuditLogs(logs);
      setError(null);
    } catch (err) {
      setError("Failed to filter audit logs");
    } finally {
      setLoading(false);
    }
  }

  async function filterByTarget(targetUserId: number) {
    try {
      setLoading(true);
      const logs = await fetchAuditLogsByTarget(targetUserId);
      setAuditLogs(logs);
      setError(null);
    } catch (err) {
      setError("Failed to filter audit logs");
    } finally {
      setLoading(false);
    }
  }

  async function filterByAction(action: string) {
    try {
      setLoading(true);
      const logs = await fetchAuditLogsByAction(action);
      setAuditLogs(logs);
      setError(null);
    } catch (err) {
      setError("Failed to filter audit logs");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshAuditLogs();
  }, []);

  return (
    <AuditLogContext.Provider
      value={{
        auditLogs,
        loading,
        error,
        refreshAuditLogs,
        filterByActor,
        filterByTarget,
        filterByAction
      }}
    >
      {children}
    </AuditLogContext.Provider>
  );
}

export function useAuditLogs() {
  const ctx = useContext(AuditLogContext);
  if (!ctx) {
    throw new Error("useAuditLogs must be used within AuditLogProvider");
  }
  return ctx;
}
