/**
 * BIRTH RECORD CONFIRMATION DOCUMENT — FULL IMPLEMENTATION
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

export const birthRecordConfirmationTable = pgTable("birth_record_confirmation", {
  id: serial("id").primaryKey(),
  membershipId: integer("membership_id").notNull(),
  userId: integer("user_id").notNull(),
  status: varchar("status", { length: 32 }).notNull().default("pending"), // pending | approved | rejected

  // Birth details
  legalFullNameAtBirth: varchar("legal_full_name_at_birth", { length: 256 }).notNull(),
  dateOfBirth: varchar("date_of_birth", { length: 32 }).notNull(),
  placeOfBirth: varchar("place_of_birth", { length: 256 }).notNull(),

  birthCertificateRef: varchar("birth_certificate_ref", { length: 256 }).notNull(),
  birthIssuingAuthority: varchar("birth_issuing_authority", { length: 256 }).notNull(),

  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  verificationCode: varchar("verification_code", { length: 64 }),
});

/* -------------------------------------------------------
   2. MEMBER CONTROLLERS
------------------------------------------------------- */

export async function createBirthRecordConfirmation(req: Request, res: Response) {
  const userId = req.session!.userId;
  const {
    legalFullNameAtBirth,
    dateOfBirth,
    placeOfBirth,
    birthCertificateRef,
    birthIssuingAuthority,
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
    .insert(birthRecordConfirmationTable)
    .values({
      membershipId: membership.id,
      userId,
      status: "pending",
      legalFullNameAtBirth,
      dateOfBirth,
      placeOfBirth,
      birthCertificateRef,
      birthIssuingAuthority,
    })
    .returning();

  return res.json({ document: doc });
}

export async function getBirthRecordConfirmationById(req: Request, res: Response) {
  const userId = req.session!.userId;
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(birthRecordConfirmationTable)
    .where(eq(birthRecordConfirmationTable.id, docId))
    .limit(1);

  if (!doc || doc.userId !== userId) {
    return res.status(404).json({ error: "Document not found" });
  }

  return res.json({ document: doc });
}

/* -------------------------------------------------------
   3. ADMIN CONTROLLER
------------------------------------------------------- */

export async function reviewBirthRecordConfirmation(req: Request, res: Response) {
  const docId = Number(req.params.id);
  const { decision } = req.body; // "approve" | "reject"

  const [doc] = await db
    .select()
    .from(birthRecordConfirmationTable)
    .where(eq(birthRecordConfirmationTable.id, docId))
    .limit(1);

  if (!doc) {
    return res.status(404).json({ error: "Document not found" });
  }

  if (decision === "approve") {
    const code = `BRC-${doc.id}-${Date.now()}`;
    const [updated] = await db
      .update(birthRecordConfirmationTable)
      .set({
        status: "approved",
        reviewedAt: new Date(),
        verificationCode: code,
      })
      .where(eq(birthRecordConfirmationTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  if (decision === "reject") {
    const [updated] = await db
      .update(birthRecordConfirmationTable)
      .set({
        status: "rejected",
        reviewedAt: new Date(),
      })
      .where(eq(birthRecordConfirmationTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  return res.status(400).json({ error: "Invalid decision" });
}

/* -------------------------------------------------------
   4. PUBLIC VERIFICATION CONTROLLER
------------------------------------------------------- */

export async function verifyBirthRecordConfirmation(req: Request, res: Response) {
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(birthRecordConfirmationTable)
    .where(eq(birthRecordConfirmationTable.id, docId))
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
      legalFullNameAtBirth: doc.legalFullNameAtBirth,
      dateOfBirth: doc.dateOfBirth,
      placeOfBirth: doc.placeOfBirth,
      birthCertificateRef: doc.birthCertificateRef,
      birthIssuingAuthority: doc.birthIssuingAuthority,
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

export function mountBirthRecordConfirmationRoutes(appRouter: Router, adminRouter: Router, publicRouter: Router) {
  // MEMBER ROUTES
  appRouter.post("/documents/birth-record-confirmation", requireAuth, createBirthRecordConfirmation);
  appRouter.get("/documents/birth-record-confirmation/:id", requireAuth, getBirthRecordConfirmationById);

  // ADMIN ROUTES
  adminRouter.post("/documents/birth-record-confirmation/:id/review", requireStaff, reviewBirthRecordConfirmation);

  // PUBLIC ROUTES
  publicRouter.get("/verify/birth-record-confirmation/:id", verifyBirthRecordConfirmation);
}
