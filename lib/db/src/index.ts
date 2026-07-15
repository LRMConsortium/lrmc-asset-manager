import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";
import { testDatabaseUrl } from "./test-db-url";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// When running tests, point at the isolated `heliumdb_test` database so that
// test rows never land in the shared dev database.
let connectionString: string;
if (process.env.NODE_ENV === "test") {
  const derived = testDatabaseUrl(process.env.DATABASE_URL);
  // Safety guard: if testDatabaseUrl() returned the input unchanged it could
  // not find a replaceable database-name segment in the URL, which means tests
  // would connect to the same database as the dev client — silently corrupting
  // dev data.  This is the same guard that setup-test-schema.ts applies for the
  // CLI path; we must enforce it here too so a malformed DATABASE_URL can't
  // silently target the wrong database at runtime.
  if (derived === process.env.DATABASE_URL) {
    throw new Error(
      `db client: the derived test database URL is identical to DATABASE_URL ` +
        `("${process.env.DATABASE_URL}"). ` +
        `This means tests would connect to the dev database. Aborting. ` +
        `Ensure DATABASE_URL ends with a recognisable database name, e.g. .../heliumdb.`
    );
  }
  connectionString = derived;
} else {
  connectionString = process.env.DATABASE_URL;
}

export const pool = new Pool({ connectionString });

// Prevent "terminating connection due to administrator command" (and similar
// server-initiated disconnections) from becoming an unhandled 'error' event
// that crashes the process.  The pg Pool already reconnects automatically on
// the next query; we just need to stop the event from propagating uncaught.
pool.on("error", (_err) => { /* swallow pool-level connection errors */ });

export const db = drizzle(pool, { schema });

export * from "./schema";
export { testDatabaseUrl } from "./test-db-url";
