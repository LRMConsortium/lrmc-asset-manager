/**
 * MARITAL STATUS VERIFICATION DOCUMENT — FULL IMPLEMENTATION
 * Schema + Controllers + Routes (Member, Admin, Public)
 */

import { Router, Request, Response } from "express";
import { db, membershipsTable, usersTable } from "@workspace/db";
import { pgTable, serial, integer, varchar, timestamp } from "drizzle-orm/pg-core";
import { eq } from "drizzle-orm";
import { requireAuth, requireStaff } from "../middlewares/auth";

/* -------------------------------------------------------
   1. SCHEMA
------------------------------------------------------- */

export const maritalStatusVerificationTable = pgTable("marital_status_verification", {
  id: serial("id").primaryKey(),
  membershipId: integer("membership_id").notNull(),
  userId: integer("user_id").notNull(),
  status: varchar("status", { length: 32 }).notNull().default("pending"), // pending | approved | rejected

  // Marital status details
  maritalStatus: varchar("marital_status", { length: 64 }).notNull(), // single | married | divorced | widowed
  spouseFullName: varchar("spouse_full_name", { length: 256 }),
  spouseNationality: varchar("spouse_nationality", { length: 128 }),
  marriageCertificateRef: varchar("marriage_certificate_ref", { length: 256 }),
  marriageIssuingAuthority: varchar("marriage_issuing_authority", { length: 256 }),

  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  verificationCode: varchar("verification_code", { length: 64 }),
});

/* -------------------------------------------------------
   2. MEMBER CONTROLLERS
------------------------------------------------------- */

export async function createMaritalStatusVerification(req: Request, res: Response) {
  const userId = req.session!.userId;
  const {
    maritalStatus,
    spouseFullName,
    spouseNationality,
    marriageCertificateRef,
    marriageIssuingAuthority,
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
    .insert(maritalStatusVerificationTable)
    .values({
      membershipId: membership.id,
      userId,
      status: "pending",
      maritalStatus,
      spouseFullName,
      spouseNationality,
      marriageCertificateRef,
      marriageIssuingAuthority,
    })
    .returning();

  return res.json({ document: doc });
}

export async function getMaritalStatusVerificationById(req: Request, res: Response) {
  const userId = req.session!.userId;
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(maritalStatusVerificationTable)
    .where(eq(maritalStatusVerificationTable.id, docId))
    .limit(1);

  if (!doc || doc.userId !== userId) {
    return res.status(404).json({ error: "Document not found" });
  }

  return res.json({ document: doc });
}

/* -------------------------------------------------------
   3. ADMIN CONTROLLER
------------------------------------------------------- */

export async function reviewMaritalStatusVerification(req: Request, res: Response) {
  const docId = Number(req.params.id);
  const { decision } = req.body; // "approve" | "reject"

  const [doc] = await db
    .select()
    .from(maritalStatusVerificationTable)
    .where(eq(maritalStatusVerificationTable.id, docId))
    .limit(1);

  if (!doc) {
    return res.status(404).json({ error: "Document not found" });
  }

  if (decision === "approve") {
    const code = `MSV-${doc.id}-${Date.now()}`;
    const [updated] = await db
      .update(maritalStatusVerificationTable)
      .set({
        status: "approved",
        reviewedAt: new Date(),
        verificationCode: code,
      })
      .where(eq(maritalStatusVerificationTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  if (decision === "reject") {
    const [updated] = await db
      .update(maritalStatusVerificationTable)
      .set({
        status: "rejected",
        reviewedAt: new Date(),
      })
      .where(eq(maritalStatusVerificationTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  return res.status(400).json({ error: "Invalid decision" });
}

/* -------------------------------------------------------
   4. PUBLIC VERIFICATION CONTROLLER
------------------------------------------------------- */

export async function verifyMaritalStatusVerification(req: Request, res: Response) {
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(maritalStatusVerificationTable)
    .where(eq(maritalStatusVerificationTable.id, docId))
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
      maritalStatus: doc.maritalStatus,
      spouseFullName: doc.spouseFullName,
      spouseNationality: doc.spouseNationality,
      marriageCertificateRef: doc.marriageCertificateRef,
      marriageIssuingAuthority: doc.marriageIssuingAuthority,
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

export function mountMaritalStatusVerificationRoutes(appRouter: Router, adminRouter: Router, publicRouter: Router) {
  // MEMBER ROUTES
  appRouter.post("/documents/marital-status-verification", requireAuth, createMaritalStatusVerification);
  appRouter.get("/documents/marital-status-verification/:id", requireAuth, getMaritalStatusVerificationById);

  // ADMIN ROUTES
  adminRouter.post("/documents/marital-status-verification/:id/review", requireStaff, reviewMaritalStatusVerification);

  // PUBLIC ROUTES
  publicRouter.get("/verify/marital-status-verification/:id", verifyMaritalStatusVerification);
}
