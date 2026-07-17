import { apiClient } from "../shared/utils/apiClient";

// Local mirror of the server-side AuditLogEntry type
export interface AuditLogEntry {
  id: number;
  actor_user_id: number;
  action: string;
  role: string | null;
  permission: string | null;
  target_user_id: number | null;
  created_at: string; // ISO timestamp
}

export async function fetchAllAuditLogs(): Promise<AuditLogEntry[]> {
  return apiClient("backoffice/rbac/audit-log/all");
}

export async function fetchAuditLogsByActor(actorUserId: number): Promise<AuditLogEntry[]> {
  return apiClient(`backoffice/rbac/audit-log/actor/${actorUserId}`);
}

export async function fetchAuditLogsByTarget(targetUserId: number): Promise<AuditLogEntry[]> {
  return apiClient(`backoffice/rbac/audit-log/target/${targetUserId}`);
}

export async function fetchAuditLogsByAction(action: string): Promise<AuditLogEntry[]> {
  return apiClient(`backoffice/rbac/audit-log/action/${action}`);
}
