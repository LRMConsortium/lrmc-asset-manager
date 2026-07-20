/**
 * EMPLOYMENT VERIFICATION DOCUMENT — FULL IMPLEMENTATION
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

export const employmentVerificationTable = pgTable("employment_verification", {
  id: serial("id").primaryKey(),
  membershipId: integer("membership_id").notNull(),
  userId: integer("user_id").notNull(),
  status: varchar("status", { length: 32 }).notNull().default("pending"), // pending | approved | rejected

  // Employment details
  employerName: varchar("employer_name", { length: 256 }).notNull(),
  employerPhone: varchar("employer_phone", { length: 64 }).notNull(),
  employerEmail: varchar("employer_email", { length: 256 }).notNull(),
  employerAddress: text("employer_address").notNull(),

  jobTitle: varchar("job_title", { length: 256 }).notNull(),
  employmentStartDate: varchar("employment_start_date", { length: 32 }).notNull(),
  employmentStatus: varchar("employment_status", { length: 64 }).notNull(), // full-time | part-time | contract | self-employed

  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  verificationCode: varchar("verification_code", { length: 64 }),
});

/* -------------------------------------------------------
   2. MEMBER CONTROLLERS
------------------------------------------------------- */

export async function createEmploymentVerification(req: Request, res: Response) {
  const userId = req.session!.userId;
  const {
    employerName,
    employerPhone,
    employerEmail,
    employerAddress,
    jobTitle,
    employmentStartDate,
    employmentStatus,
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
    .insert(employmentVerificationTable)
    .values({
      membershipId: membership.id,
      userId,
      status: "pending",
      employerName,
      employerPhone,
      employerEmail,
      employerAddress,
      jobTitle,
      employmentStartDate,
      employmentStatus,
    })
    .returning();

  return res.json({ document: doc });
}

export async function getEmploymentVerificationById(req: Request, res: Response) {
  const userId = req.session!.userId;
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(employmentVerificationTable)
    .where(eq(employmentVerificationTable.id, docId))
    .limit(1);

  if (!doc || doc.userId !== userId) {
    return res.status(404).json({ error: "Document not found" });
  }

  return res.json({ document: doc });
}

/* -------------------------------------------------------
   3. ADMIN CONTROLLER
------------------------------------------------------- */

export async function reviewEmploymentVerification(req: Request, res: Response) {
  const docId = Number(req.params.id);
  const { decision } = req.body; // "approve" | "reject"

  const [doc] = await db
    .select()
    .from(employmentVerificationTable)
    .where(eq(employmentVerificationTable.id, docId))
    .limit(1);

  if (!doc) {
    return res.status(404).json({ error: "Document not found" });
  }

  if (decision === "approve") {
    const code = `EV-${doc.id}-${Date.now()}`;
    const [updated] = await db
      .update(employmentVerificationTable)
      .set({
        status: "approved",
        reviewedAt: new Date(),
        verificationCode: code,
      })
      .where(eq(employmentVerificationTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  if (decision === "reject") {
    const [updated] = await db
      .update(employmentVerificationTable)
      .set({
        status: "rejected",
        reviewedAt: new Date(),
      })
      .where(eq(employmentVerificationTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  return res.status(400).json({ error: "Invalid decision" });
}

/* -------------------------------------------------------
   4. PUBLIC VERIFICATION CONTROLLER
------------------------------------------------------- */

export async function verifyEmploymentVerification(req: Request, res: Response) {
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(employmentVerificationTable)
    .where(eq(employmentVerificationTable.id, docId))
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
      memberName: user.fullName,
      employerName: doc.employerName,
      employerAddress: doc.employerAddress,
      jobTitle: doc.jobTitle,
      employmentStartDate: doc.employmentStartDate,
      employmentStatus: doc.employmentStatus,
      status: doc.status,
      issuedAt: doc.createdAt,
      verifiedAt: new Date().toISOString(),
      verificationCode: doc.verificationCode,
    },
  });
}

/* -------------------------------------------------------
   5. ROUTES (MEMBER + ADMIN + PUBLIC)
------------------------------------------------------- */

export function mountEmploymentVerificationRoutes(appRouter: Router, adminRouter: Router, publicRouter: Router) {
  // MEMBER ROUTES
  appRouter.post("/documents/employment-verification", requireAuth, createEmploymentVerification);
  appRouter.get("/documents/employment-verification/:id", requireAuth, getEmploymentVerificationById);

  // ADMIN ROUTES
  adminRouter.post("/documents/employment-verification/:id/review", requireAdmin, reviewEmploymentVerification);

  // PUBLIC ROUTES
  publicRouter.get("/verify/employment-verification/:id", verifyEmploymentVerification);
}
