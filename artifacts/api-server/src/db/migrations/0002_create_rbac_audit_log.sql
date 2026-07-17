-- RBAC audit log table
-- Created: 2026-07-17
-- IF NOT EXISTS makes this safe to re-run.

CREATE TABLE IF NOT EXISTS rbac_audit_log (
  id SERIAL PRIMARY KEY,
  actor_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  role VARCHAR(50),
  permission VARCHAR(100),
  target_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
