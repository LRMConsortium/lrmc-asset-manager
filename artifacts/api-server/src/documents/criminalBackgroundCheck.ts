/**
 * CRIMINAL BACKGROUND CHECK CONFIRMATION — FULL IMPLEMENTATION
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

export const criminalBackgroundCheckTable = pgTable("criminal_background_check", {
  id: serial("id").primaryKey(),
  membershipId: integer("membership_id").notNull(),
  userId: integer("user_id").notNull(),
  status: varchar("status", { length: 32 }).notNull().default("pending"), // pending | approved | rejected

  // Background check details
  certificateRef: varchar("certificate_ref", { length: 256 }).notNull(),
  issuingAuthority: varchar("issuing_authority", { length: 256 }).notNull(),
  issueDate: varchar("issue_date", { length: 32 }).notNull(),
  result: varchar("result", { length: 64 }).notNull(), // clear | record-found | pending-verification

  // Optional details
  notes: text("notes"),

  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  verificationCode: varchar("verification_code", { length: 64 }),
});

/* -------------------------------------------------------
   2. MEMBER CONTROLLERS
------------------------------------------------------- */

export async function createCriminalBackgroundCheck(req: Request, res: Response) {
  const userId = req.session!.userId;
  const {
    certificateRef,
    issuingAuthority,
    issueDate,
    result,
    notes,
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
    .insert(criminalBackgroundCheckTable)
    .values({
      membershipId: membership.id,
      userId,
      status: "pending",
      certificateRef,
      issuingAuthority,
      issueDate,
      result,
      notes,
    })
    .returning();

  return res.json({ document: doc });
}

export async function getCriminalBackgroundCheckById(req: Request, res: Response) {
  const userId = req.session!.userId;
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(criminalBackgroundCheckTable)
    .where(eq(criminalBackgroundCheckTable.id, docId))
    .limit(1);

  if (!doc || doc.userId !== userId) {
    return res.status(404).json({ error: "Document not found" });
  }

  return res.json({ document: doc });
}

/* -------------------------------------------------------
   3. ADMIN CONTROLLER
------------------------------------------------------- */

export async function reviewCriminalBackgroundCheck(req: Request, res: Response) {
  const docId = Number(req.params.id);
  const { decision } = req.body; // "approve" | "reject"

  const [doc] = await db
    .select()
    .from(criminalBackgroundCheckTable)
    .where(eq(criminalBackgroundCheckTable.id, docId))
    .limit(1);

  if (!doc) {
    return res.status(404).json({ error: "Document not found" });
  }

  if (decision === "approve") {
    const code = `CBC-${doc.id}-${Date.now()}`;
    const [updated] = await db
      .update(criminalBackgroundCheckTable)
      .set({
        status: "approved",
        reviewedAt: new Date(),
        verificationCode: code,
      })
      .where(eq(criminalBackgroundCheckTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  if (decision === "reject") {
    const [updated] = await db
      .update(criminalBackgroundCheckTable)
      .set({
        status: "rejected",
        reviewedAt: new Date(),
      })
      .where(eq(criminalBackgroundCheckTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  return res.status(400).json({ error: "Invalid decision" });
}

/* -------------------------------------------------------
   4. PUBLIC VERIFICATION CONTROLLER
------------------------------------------------------- */

export async function verifyCriminalBackgroundCheck(req: Request, res: Response) {
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(criminalBackgroundCheckTable)
    .where(eq(criminalBackgroundCheckTable.id, docId))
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
      certificateRef: doc.certificateRef,
      issuingAuthority: doc.issuingAuthority,
      issueDate: doc.issueDate,
      result: doc.result,
      notes: doc.notes,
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

export function mountCriminalBackgroundCheckRoutes(appRouter: Router, adminRouter: Router, publicRouter: Router) {
  // MEMBER ROUTES
  appRouter.post("/documents/criminal-background-check", requireAuth, createCriminalBackgroundCheck);
  appRouter.get("/documents/criminal-background-check/:id", requireAuth, getCriminalBackgroundCheckById);

  // ADMIN ROUTES
  adminRouter.post("/documents/criminal-background-check/:id/review", requireAdmin, reviewCriminalBackgroundCheck);

  // PUBLIC ROUTES
  publicRouter.get("/verify/criminal-background-check/:id", verifyCriminalBackgroundCheck);
}
