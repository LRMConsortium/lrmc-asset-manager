import { describe, it, expect, beforeAll } from "vitest";
import { eq } from "drizzle-orm";
import { db, usersTable, rolesTable, userRolesTable } from "@workspace/db";
import { ingestRBACSeeds } from "../rbac/ingestRBACSeeds";
import { getDashboardSummary } from "../dashboard/dashboardService";
import { createAdminUser, createMemberUser, anonymousAgent } from "./helpers";
import type { DashboardSummary } from "../types/dashboardTypes";

// ---------------------------------------------------------------------------
// Seed RBAC so requirePermission("view_admin_dashboard") can resolve
// ---------------------------------------------------------------------------

beforeAll(async () => {
  await ingestRBACSeeds();
});

// ---------------------------------------------------------------------------
// dashboardService — shape tests
// ---------------------------------------------------------------------------

describe("getDashboardSummary()", () => {
  it("returns a DashboardSummary with the correct shape", async () => {
    const summary: DashboardSummary = await getDashboardSummary();

    // members
    expect(summary.members).toBeDefined();
    expect(typeof summary.members.totalMembers).toBe("number");
    expect(typeof summary.members.activeMembers).toBe("number");
    expect(typeof summary.members.pendingMembers).toBe("number");

    // finance
    expect(summary.finance).toBeDefined();
    expect(typeof summary.finance.totalRevenueCents).toBe("number");
    expect(typeof summary.finance.revenueLast30DaysCents).toBe("number");
    expect(typeof summary.finance.outstandingBalancesCents).toBe("number");

    // ususu
    expect(summary.ususu).toBeDefined();
    expect(typeof summary.ususu.activeCycles).toBe("number");
    expect(typeof summary.ususu.totalContributors).toBe("number");
    expect(typeof summary.ususu.totalPoolValueCents).toBe("number");

    // marketplace
    expect(summary.marketplace).toBeDefined();
    expect(typeof summary.marketplace.activeListings).toBe("number");
    expect(typeof summary.marketplace.pendingApprovals).toBe("number");
    expect(typeof summary.marketplace.totalAdvertisers).toBe("number");

    // system
    expect(summary.system).toBeDefined();
    expect(typeof summary.system.errorCountLast24h).toBe("number");
    expect(
      summary.system.lastDeploymentTimestamp === null ||
        typeof summary.system.lastDeploymentTimestamp === "string"
    ).toBe(true);
  });

  it("all numeric fields are non-negative", async () => {
    const summary = await getDashboardSummary();

    const numericFields = [
      summary.members.totalMembers,
      summary.members.activeMembers,
      summary.members.pendingMembers,
      summary.finance.totalRevenueCents,
      summary.finance.revenueLast30DaysCents,
      summary.finance.outstandingBalancesCents,
      summary.ususu.activeCycles,
      summary.ususu.totalContributors,
      summary.ususu.totalPoolValueCents,
      summary.marketplace.activeListings,
      summary.marketplace.pendingApprovals,
      summary.marketplace.totalAdvertisers,
      summary.system.errorCountLast24h,
    ];

    for (const value of numericFields) {
      expect(value).toBeGreaterThanOrEqual(0);
    }
  });
});

// ---------------------------------------------------------------------------
// GET /admin/dashboard/summary — access control
// ---------------------------------------------------------------------------

describe("GET /admin/dashboard/summary — access control", () => {
  it("returns 401 for anonymous requests", async () => {
    const res = await anonymousAgent().get("/api/admin/dashboard/summary");
    expect(res.status).toBe(401);
  });

  it("returns 403 for a member without view_admin_dashboard permission", async () => {
    const member = await createMemberUser("dash-member");
    const res = await member.agent.get("/api/admin/dashboard/summary");
    expect(res.status).toBe(403);
  });

  it("returns 200 with DashboardSummary for an admin with view_admin_dashboard", async () => {
    const admin = await createAdminUser("dash-admin");

    // Link the admin user to the 'admin' role in the RBAC user_roles table
    // so requirePermission can resolve view_admin_dashboard
    const adminRole = await db.query.rolesTable.findFirst({
      where: eq(rolesTable.name, "admin"),
    });
    if (adminRole) {
      await db
        .insert(userRolesTable)
        .values({ userId: admin.id, roleId: adminRole.id })
        .onConflictDoNothing();
    }

    const res = await admin.agent.get("/api/admin/dashboard/summary");
    expect(res.status).toBe(200);

    const body: DashboardSummary = res.body;
    expect(body.members).toBeDefined();
    expect(body.finance).toBeDefined();
    expect(body.ususu).toBeDefined();
    expect(body.marketplace).toBeDefined();
    expect(body.system).toBeDefined();
  });
});
