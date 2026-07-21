/**
 * RESIDENCY CONFIRMATION DOCUMENT — FULL IMPLEMENTATION
 * Schema + Controllers + Routes (Member, Admin, Public)
 */

import { Router, Request, Response } from "express";
import { db, membershipsTable, usersTable } from "@workspace/db";
import { pgTable, serial, integer, varchar, text, timestamp } from "drizzle-orm/pg-core";
import { eq } from "drizzle-orm";
import { requireAuth, requireStaff } from "../middlewares/auth";

/* -------------------------------------------------------
   1. SCHEMA
------------------------------------------------------- */

export const residencyConfirmationTable = pgTable("residency_confirmation", {
  id: serial("id").primaryKey(),
  membershipId: integer("membership_id").notNull(),
  userId: integer("user_id").notNull(),
  status: varchar("status", { length: 32 }).notNull().default("pending"), // pending | approved | rejected

  // Residency details
  residenceAddress: text("residence_address").notNull(),
  residenceStartDate: varchar("residence_start_date", { length: 32 }).notNull(),
  residenceType: varchar("residence_type", { length: 64 }).notNull(), // owned | rented | hosted | other

  // Verification details
  confirmingPartyName: varchar("confirming_party_name", { length: 256 }).notNull(),
  confirmingPartyRole: varchar("confirming_party_role", { length: 128 }).notNull(), // landlord | host | employer | owner | other
  confirmingPartyPhone: varchar("confirming_party_phone", { length: 64 }).notNull(),
  confirmingPartyEmail: varchar("confirming_party_email", { length: 256 }).notNull(),

  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  verificationCode: varchar("verification_code", { length: 64 }),
});

/* -------------------------------------------------------
   2. MEMBER CONTROLLERS
------------------------------------------------------- */

export async function createResidencyConfirmation(req: Request, res: Response) {
  const userId = req.session!.userId;
  const {
    residenceAddress,
    residenceStartDate,
    residenceType,
    confirmingPartyName,
    confirmingPartyRole,
    confirmingPartyPhone,
    confirmingPartyEmail,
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
    .insert(residencyConfirmationTable)
    .values({
      membershipId: membership.id,
      userId,
      status: "pending",
      residenceAddress,
      residenceStartDate,
      residenceType,
      confirmingPartyName,
      confirmingPartyRole,
      confirmingPartyPhone,
      confirmingPartyEmail,
    })
    .returning();

  return res.json({ document: doc });
}

export async function getResidencyConfirmationById(req: Request, res: Response) {
  const userId = req.session!.userId;
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(residencyConfirmationTable)
    .where(eq(residencyConfirmationTable.id, docId))
    .limit(1);

  if (!doc || doc.userId !== userId) {
    return res.status(404).json({ error: "Document not found" });
  }

  return res.json({ document: doc });
}

/* -------------------------------------------------------
   3. ADMIN CONTROLLER
------------------------------------------------------- */

export async function reviewResidencyConfirmation(req: Request, res: Response) {
  const docId = Number(req.params.id);
  const { decision } = req.body; // "approve" | "reject"

  const [doc] = await db
    .select()
    .from(residencyConfirmationTable)
    .where(eq(residencyConfirmationTable.id, docId))
    .limit(1);

  if (!doc) {
    return res.status(404).json({ error: "Document not found" });
  }

  if (decision === "approve") {
    const code = `RC-${doc.id}-${Date.now()}`;
    const [updated] = await db
      .update(residencyConfirmationTable)
      .set({
        status: "approved",
        reviewedAt: new Date(),
        verificationCode: code,
      })
      .where(eq(residencyConfirmationTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  if (decision === "reject") {
    const [updated] = await db
      .update(residencyConfirmationTable)
      .set({
        status: "rejected",
        reviewedAt: new Date(),
      })
      .where(eq(residencyConfirmationTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  return res.status(400).json({ error: "Invalid decision" });
}

/* -------------------------------------------------------
   4. PUBLIC VERIFICATION CONTROLLER
------------------------------------------------------- */

export async function verifyResidencyConfirmation(req: Request, res: Response) {
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(residencyConfirmationTable)
    .where(eq(residencyConfirmationTable.id, docId))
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
      residenceAddress: doc.residenceAddress,
      residenceStartDate: doc.residenceStartDate,
      residenceType: doc.residenceType,
      confirmingPartyName: doc.confirmingPartyName,
      confirmingPartyRole: doc.confirmingPartyRole,
      confirmingPartyPhone: doc.confirmingPartyPhone,
      confirmingPartyEmail: doc.confirmingPartyEmail,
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

export function mountResidencyConfirmationRoutes(appRouter: Router, adminRouter: Router, publicRouter: Router) {
  // MEMBER ROUTES
  appRouter.post("/documents/residency-confirmation", requireAuth, createResidencyConfirmation);
  appRouter.get("/documents/residency-confirmation/:id", requireAuth, getResidencyConfirmationById);

  // ADMIN ROUTES
  adminRouter.post("/documents/residency-confirmation/:id/review", requireStaff, reviewResidencyConfirmation);

  // PUBLIC ROUTES
  publicRouter.get("/verify/residency-confirmation/:id", verifyResidencyConfirmation);
}
