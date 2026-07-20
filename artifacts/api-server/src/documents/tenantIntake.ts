/**
 * TENANT INTAKE DOCUMENT — FULL IMPLEMENTATION
 * Schema + Controllers + Routes (Member, Admin, Public)
 */

import { Router, Request, Response } from "express";
import { db, membershipsTable, usersTable } from "@workspace/db";
import { pgTable, serial, integer, varchar, text, timestamp } from "drizzle-orm/pg-core";
import { eq } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../middlewares/auth";

/* -------------------------------------------------------
   1. SCHEMA
------------------------------------------------------- */

export const tenantIntakeTable = pgTable("tenant_intake", {
  id: serial("id").primaryKey(),
  membershipId: integer("membership_id").notNull(),
  userId: integer("user_id").notNull(),
  status: varchar("status", { length: 32 }).notNull().default("pending"), // pending | approved | rejected

  // Tenant details
  tenantFullName: varchar("tenant_full_name", { length: 256 }).notNull(),
  tenantPhone: varchar("tenant_phone", { length: 64 }).notNull(),
  tenantEmail: varchar("tenant_email", { length: 256 }).notNull(),

  // Property details
  propertyAddress: text("property_address").notNull(),
  moveInDate: varchar("move_in_date", { length: 32 }).notNull(),
  leaseType: varchar("lease_type", { length: 64 }).notNull(), // month-to-month | fixed-term

  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  verificationCode: varchar("verification_code", { length: 64 }),
});

/* -------------------------------------------------------
   2. MEMBER CONTROLLERS
------------------------------------------------------- */

export async function createTenantIntake(req: Request, res: Response) {
  const userId = req.session!.userId;
  const {
    tenantFullName,
    tenantPhone,
    tenantEmail,
    propertyAddress,
    moveInDate,
    leaseType,
  } = req.body;

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.userId, userId))
    .limit(1);

  if (!membership || membership.status !== "active") {
    return res.status(403).json({ error: "Active membership required" });
  }

  const [doc] = await db
    .insert(tenantIntakeTable)
    .values({
      membershipId: membership.id,
      userId,
      status: "pending",
      tenantFullName,
      tenantPhone,
      tenantEmail,
      propertyAddress,
      moveInDate,
      leaseType,
    })
    .returning();

  return res.json({ document: doc });
}

export async function getTenantIntakeById(req: Request, res: Response) {
  const userId = req.session!.userId;
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(tenantIntakeTable)
    .where(eq(tenantIntakeTable.id, docId))
    .limit(1);

  if (!doc || doc.userId !== userId) {
    return res.status(404).json({ error: "Document not found" });
  }

  return res.json({ document: doc });
}

/* -------------------------------------------------------
   3. ADMIN CONTROLLER
------------------------------------------------------- */

export async function reviewTenantIntake(req: Request, res: Response) {
  const docId = Number(req.params.id);
  const { decision } = req.body; // "approve" | "reject"

  const [doc] = await db
    .select()
    .from(tenantIntakeTable)
    .where(eq(tenantIntakeTable.id, docId))
    .limit(1);

  if (!doc) {
    return res.status(404).json({ error: "Document not found" });
  }

  if (decision === "approve") {
    const code = `TI-${doc.id}-${Date.now()}`;
    const [updated] = await db
      .update(tenantIntakeTable)
      .set({
        status: "approved",
        reviewedAt: new Date(),
        verificationCode: code,
      })
      .where(eq(tenantIntakeTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  if (decision === "reject") {
    const [updated] = await db
      .update(tenantIntakeTable)
      .set({
        status: "rejected",
        reviewedAt: new Date(),
      })
      .where(eq(tenantIntakeTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  return res.status(400).json({ error: "Invalid decision" });
}

/* -------------------------------------------------------
   4. PUBLIC VERIFICATION CONTROLLER
------------------------------------------------------- */

export async function verifyTenantIntake(req: Request, res: Response) {
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(tenantIntakeTable)
    .where(eq(tenantIntakeTable.id, docId))
    .limit(1);

  if (!doc || doc.status !== "approved") {
    return res.status(404).json({ error: "Approved document not found" });
  }

  const [user] = await db
    .select({ fullName: usersTable.fullName, email: usersTable.email })
    .from(usersTable)
    .where(eq(usersTable.id, doc.userId))
    .limit(1);

  return res.json({
    document: {
      documentId: doc.id,
      tenantFullName: doc.tenantFullName,
      propertyAddress: doc.propertyAddress,
      moveInDate: doc.moveInDate,
      leaseType: doc.leaseType,
      status: doc.status,
      issuedAt: doc.createdAt,
      verifiedAt: new Date().toISOString(),
      verificationCode: doc.verificationCode,
      memberName: user.fullName,
    },
  });
}

/* -------------------------------------------------------
   5. ROUTES (MEMBER + ADMIN + PUBLIC)
------------------------------------------------------- */

export function mountTenantIntakeRoutes(appRouter: Router, adminRouter: Router, publicRouter: Router) {
  // MEMBER ROUTES
  appRouter.post("/documents/tenant-intake", requireAuth, createTenantIntake);
  appRouter.get("/documents/tenant-intake/:id", requireAuth, getTenantIntakeById);

  // ADMIN ROUTES
  adminRouter.post("/documents/tenant-intake/:id/review", requireAdmin, reviewTenantIntake);

  // PUBLIC ROUTES
  publicRouter.get("/verify/tenant-intake/:id", verifyTenantIntake);
}
