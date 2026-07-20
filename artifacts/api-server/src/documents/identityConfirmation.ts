/**
 * IDENTITY CONFIRMATION DOCUMENT — FULL IMPLEMENTATION
 * Schema + Controllers + Routes (Member, Admin, Public)
 */

import { Router, Request, Response } from "express";
import { db, membershipsTable, usersTable } from "@workspace/db";
import { pgTable, serial, integer, varchar, timestamp } from "drizzle-orm/pg-core";
import { eq } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../middlewares/auth";

/* -------------------------------------------------------
   1. SCHEMA
------------------------------------------------------- */

export const identityConfirmationTable = pgTable("identity_confirmation", {
  id: serial("id").primaryKey(),
  membershipId: integer("membership_id").notNull(),
  userId: integer("user_id").notNull(),
  status: varchar("status", { length: 32 }).notNull().default("pending"), // pending | approved | rejected

  // Identity details
  legalFullName: varchar("legal_full_name", { length: 256 }).notNull(),
  dateOfBirth: varchar("date_of_birth", { length: 32 }).notNull(),
  nationality: varchar("nationality", { length: 128 }).notNull(),
  idType: varchar("id_type", { length: 64 }).notNull(), // passport | national-id | driver's-license | other
  idNumber: varchar("id_number", { length: 128 }).notNull(),
  idIssuingAuthority: varchar("id_issuing_authority", { length: 256 }).notNull(),

  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  verificationCode: varchar("verification_code", { length: 64 }),
});

/* -------------------------------------------------------
   2. MEMBER CONTROLLERS
------------------------------------------------------- */

export async function createIdentityConfirmation(req: Request, res: Response) {
  const userId = req.session!.userId;
  const {
    legalFullName,
    dateOfBirth,
    nationality,
    idType,
    idNumber,
    idIssuingAuthority,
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
    .insert(identityConfirmationTable)
    .values({
      membershipId: membership.id,
      userId,
      status: "pending",
      legalFullName,
      dateOfBirth,
      nationality,
      idType,
      idNumber,
      idIssuingAuthority,
    })
    .returning();

  return res.json({ document: doc });
}

export async function getIdentityConfirmationById(req: Request, res: Response) {
  const userId = req.session!.userId;
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(identityConfirmationTable)
    .where(eq(identityConfirmationTable.id, docId))
    .limit(1);

  if (!doc || doc.userId !== userId) {
    return res.status(404).json({ error: "Document not found" });
  }

  return res.json({ document: doc });
}

/* -------------------------------------------------------
   3. ADMIN CONTROLLER
------------------------------------------------------- */

export async function reviewIdentityConfirmation(req: Request, res: Response) {
  const docId = Number(req.params.id);
  const { decision } = req.body; // "approve" | "reject"

  const [doc] = await db
    .select()
    .from(identityConfirmationTable)
    .where(eq(identityConfirmationTable.id, docId))
    .limit(1);

  if (!doc) {
    return res.status(404).json({ error: "Document not found" });
  }

  if (decision === "approve") {
    const code = `IC-${doc.id}-${Date.now()}`;
    const [updated] = await db
      .update(identityConfirmationTable)
      .set({
        status: "approved",
        reviewedAt: new Date(),
        verificationCode: code,
      })
      .where(eq(identityConfirmationTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  if (decision === "reject") {
    const [updated] = await db
      .update(identityConfirmationTable)
      .set({
        status: "rejected",
        reviewedAt: new Date(),
      })
      .where(eq(identityConfirmationTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  return res.status(400).json({ error: "Invalid decision" });
}

/* -------------------------------------------------------
   4. PUBLIC VERIFICATION CONTROLLER
------------------------------------------------------- */

export async function verifyIdentityConfirmation(req: Request, res: Response) {
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(identityConfirmationTable)
    .where(eq(identityConfirmationTable.id, docId))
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
      legalFullName: doc.legalFullName,
      dateOfBirth: doc.dateOfBirth,
      nationality: doc.nationality,
      idType: doc.idType,
      idNumber: doc.idNumber,
      idIssuingAuthority: doc.idIssuingAuthority,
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

export function mountIdentityConfirmationRoutes(appRouter: Router, adminRouter: Router, publicRouter: Router) {
  // MEMBER ROUTES
  appRouter.post("/documents/identity-confirmation", requireAuth, createIdentityConfirmation);
  appRouter.get("/documents/identity-confirmation/:id", requireAuth, getIdentityConfirmationById);

  // ADMIN ROUTES
  adminRouter.post("/documents/identity-confirmation/:id/review", requireAdmin, reviewIdentityConfirmation);

  // PUBLIC ROUTES
  publicRouter.get("/verify/identity-confirmation/:id", verifyIdentityConfirmation);
}
