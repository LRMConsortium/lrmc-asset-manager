/**
 * Verifies that the test database schema is in sync after `drizzle-kit push --force`.
 *
 * Connects to heliumdb_test and performs two checks:
 *
 * 1. TABLE CHECK — every table defined in the Drizzle schema actually exists.
 *    Table names are derived at runtime from the schema exports so new tables
 *    are automatically covered without updating a static list.
 *
 * 2. COLUMN CHECK — every column defined in the Drizzle schema must exist in
 *    the test database.  The list is derived at runtime from the schema exports
 *    so it automatically stays in sync when new columns are added — no manual
 *    checklist to maintain.
 *
 * Both checks exit non-zero with a clear message so the test runner is blocked
 * rather than silently running against an outdated or half-applied schema.
 *
 * Run via:  pnpm --filter @workspace/db run verify-test-schema
 */
import { getTableColumns, getTableName, isTable, Table } from "drizzle-orm";
import pg from "pg";
import * as schema from "./schema/index.js";
import { testDatabaseUrl } from "./test-db-url.js";
import { runVerifyTestSchema } from "./verify-test-schema-core.js";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set.");
}

const testUrl = testDatabaseUrl(process.env.DATABASE_URL);

if (testUrl === process.env.DATABASE_URL) {
  console.error(
    "verify-test-schema: derived test DB URL is identical to DATABASE_URL — " +
      "refusing to verify against the dev database."
  );
  process.exit(1);
}

/** Derive expected table names from the Drizzle schema at runtime. */
const schemaTables = Object.values(schema).filter(isTable) as Table[];

const expectedTables: string[] = schemaTables.map((t) => getTableName(t)).sort();

if (expectedTables.length === 0) {
  console.error(
    "verify-test-schema: no Drizzle Table instances found in the schema exports. " +
      "Check that lib/db/src/schema/index.ts exports all table definitions."
  );
  process.exit(1);
}

/**
 * Derive expected [table, column] pairs from the Drizzle schema at runtime.
 *
 * Every column defined in the schema is included automatically, so the checklist
 * never drifts when migrations add new columns.  No manual maintenance required.
 */
const expectedColumns: Array<[table: string, column: string]> = schemaTables
  .flatMap((table) => {
    const tableName = getTableName(table);
    const columns = getTableColumns(table);
    return Object.values(columns).map(
      (col) => [tableName, col.name] as [string, string]
    );
  })
  .sort(([ta, ca], [tb, cb]) => ta.localeCompare(tb) || ca.localeCompare(cb));

if (expectedColumns.length === 0) {
  console.error(
    "verify-test-schema: no columns found in the Drizzle schema exports. " +
      "Check that lib/db/src/schema/index.ts exports all table definitions."
  );
  process.exit(1);
}

const pool = new Pool({ connectionString: testUrl });

try {
  await runVerifyTestSchema(pool, { expectedTables, expectedColumns });

  console.log(
    `verify-test-schema: tables OK — all ${expectedTables.length} expected tables are present in heliumdb_test.`
  );
  console.log(
    `verify-test-schema: columns OK — all ${expectedColumns.length} schema-derived columns are present in heliumdb_test.`
  );
} catch (err) {
  console.error(String(err instanceof Error ? err.message : err));
  process.exit(1);
} finally {
  await pool.end();
}
