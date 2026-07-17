export interface AuditLogEntry {
  id: number;
  actor_user_id: number;
  action: string;
  role: string | null;
  permission: string | null;
  target_user_id: number | null;
  created_at: string; // ISO timestamp
}

export interface AuditLogFilter {
  actorUserId?: number;
  targetUserId?: number;
  action?: string;
}

export interface AuditLogResponse {
  logs: AuditLogEntry[];
}
