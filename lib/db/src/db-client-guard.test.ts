/**
 * Unit tests for the malformed-DATABASE_URL guard in the runtime db client
 * (lib/db/src/index.ts).
 *
 * The guard mirrors the one in setup-test-schema.ts: when NODE_ENV === "test"
 * and testDatabaseUrl() returns its input unchanged (because it could not find
 * a replaceable database-name segment), the db client must throw rather than
 * silently connecting to the dev database.
 *
 * All tests use vi.doMock() + vi.resetModules() so that the module-level
 * throw fires for each import and pg / drizzle never attempt a real connection.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// ─── helpers ─────────────────────────────────────────────────────────────────

/** Registers non-hoisted mocks and resets the module registry before each test. */
function setupMocks() {
  vi.resetModules();

  // Prevent pg.Pool from opening a real socket.
  // Pool is used with `new`, so the mock must be a class/function, not an arrow.
  vi.doMock("pg", () => {
    class MockPool {
      on() { /* no-op */ }
    }
    return { default: { Pool: MockPool } };
  });

  // Prevent drizzle-orm from doing anything meaningful.
  vi.doMock("drizzle-orm/node-postgres", () => ({
    drizzle: vi.fn().mockReturnValue({}),
  }));

  // Stub the schema barrel so no other DB-touching code runs on import.
  vi.doMock("./schema", () => ({}));
  vi.doMock("./schema/index", () => ({}));
}

// ─── guard: malformed DATABASE_URL in test mode ──────────────────────────────

describe("db client – malformed DATABASE_URL guard (NODE_ENV=test)", () => {
  beforeEach(setupMocks);

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("throws when DATABASE_URL is completely unparseable", async () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("DATABASE_URL", "not-a-url-at-all");

    await expect(import("./index.js")).rejects.toThrow(
      "db client: the derived test database URL is identical to DATABASE_URL"
    );
  });

  it("throws when DATABASE_URL has no path segment (query-param-only format)", async () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("DATABASE_URL", "postgresql://user:pass@host?dbname=heliumdb");

    await expect(import("./index.js")).rejects.toThrow(
      "db client: the derived test database URL is identical to DATABASE_URL"
    );
  });

  it("throws when DATABASE_URL path is just '/' with no database name", async () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("DATABASE_URL", "postgresql://user:pass@host/");

    await expect(import("./index.js")).rejects.toThrow(
      "db client: the derived test database URL is identical to DATABASE_URL"
    );
  });

  it("includes the bad URL in the error message so the cause is obvious", async () => {
    const badUrl = "not-a-url-at-all";
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("DATABASE_URL", badUrl);

    const err = await import("./index.js").catch((e: unknown) => e);
    expect(err).toBeInstanceOf(Error);
    expect((err as Error).message).toContain(badUrl);
  });

  it("does NOT throw when DATABASE_URL has a valid single path segment", async () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("DATABASE_URL", "postgresql://user:pass@host/heliumdb");

    // A well-formed URL should resolve without throwing.
    await expect(import("./index.js")).resolves.toBeDefined();
  });
});

// ─── guard: production / non-test mode ──────────────────────────────────────

describe("db client – no guard applied outside test mode", () => {
  beforeEach(setupMocks);

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
  });

  it("does not throw in production mode even when the URL has no path segment", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DATABASE_URL", "postgresql://user:pass@host?dbname=heliumdb");

    // The guard only runs under NODE_ENV=test; production should be unaffected.
    await expect(import("./index.js")).resolves.toBeDefined();
  });

  it("does not throw in development mode with a bare host URL", async () => {
    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("DATABASE_URL", "postgresql://user:pass@host/heliumdb");

    await expect(import("./index.js")).resolves.toBeDefined();
  });
});
