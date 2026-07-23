---
name: Drizzle push requires TTY for constraint prompts
description: drizzle-kit push fails non-interactively when schema changes trigger interactive prompts
---

`drizzle-kit push` will throw `Interactive prompts require a TTY terminal` when it detects a potentially destructive change (e.g. adding a unique constraint to a populated table) and wants the user to confirm or truncate.

**Why:** Drizzle's CLI uses interactive prompts for safety; in a non-TTY shell (CI, piped, agent) these fail.

**How to apply:** For purely additive changes (new columns, new tables), use direct SQL instead:
```sql
ALTER TABLE my_table ADD COLUMN IF NOT EXISTS new_col INTEGER;
```
Run via `executeSql({ sqlQuery: "..." })` in CodeExecution. Only reach for `drizzle-kit push` for changes that don't touch existing populated tables with constraints.
