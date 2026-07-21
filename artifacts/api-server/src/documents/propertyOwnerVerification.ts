/**
 * PROPERTY OWNER VERIFICATION DOCUMENT — FULL IMPLEMENTATION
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

export const propertyOwnerVerificationTable = pgTable("property_owner_verification", {
  id: serial("id").primaryKey(),
  membershipId: integer("membership_id").notNull(),
  userId: integer("user_id").notNull(),
  status: varchar("status", { length: 32 }).notNull().default("pending"), // pending | approved | rejected

  // Owner details
  ownerFullName: varchar("owner_full_name", { length: 256 }).notNull(),
  ownerPhone: varchar("owner_phone", { length: 64 }).notNull(),
  ownerEmail: varchar("owner_email", { length: 256 }).notNull(),

  // Property details
  propertyAddress: text("property_address").notNull(),
  proofOfOwnershipType: varchar("proof_of_ownership_type", { length: 128 }).notNull(), // deed | lease | certificate | other
  proofOfOwnershipRef: varchar("proof_of_ownership_ref", { length: 256 }).notNull(),

  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  verificationCode: varchar("verification_code", { length: 64 }),
});

/* -------------------------------------------------------
   2. MEMBER CONTROLLERS
------------------------------------------------------- */

export async function createPropertyOwnerVerification(req: Request, res: Response) {
  const userId = req.session!.userId;
  const {
    ownerFullName,
    ownerPhone,
    ownerEmail,
    propertyAddress,
    proofOfOwnershipType,
    proofOfOwnershipRef,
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
    .insert(propertyOwnerVerificationTable)
    .values({
      membershipId: membership.id,
      userId,
      status: "pending",
      ownerFullName,
      ownerPhone,
      ownerEmail,
      propertyAddress,
      proofOfOwnershipType,
      proofOfOwnershipRef,
    })
    .returning();

  return res.json({ document: doc });
}

export async function getPropertyOwnerVerificationById(req: Request, res: Response) {
  const userId = req.session!.userId;
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(propertyOwnerVerificationTable)
    .where(eq(propertyOwnerVerificationTable.id, docId))
    .limit(1);

  if (!doc || doc.userId !== userId) {
    return res.status(404).json({ error: "Document not found" });
  }

  return res.json({ document: doc });
}

/* -------------------------------------------------------
   3. ADMIN CONTROLLER
------------------------------------------------------- */

export async function reviewPropertyOwnerVerification(req: Request, res: Response) {
  const docId = Number(req.params.id);
  const { decision } = req.body; // "approve" | "reject"

  const [doc] = await db
    .select()
    .from(propertyOwnerVerificationTable)
    .where(eq(propertyOwnerVerificationTable.id, docId))
    .limit(1);

  if (!doc) {
    return res.status(404).json({ error: "Document not found" });
  }

  if (decision === "approve") {
    const code = `POV-${doc.id}-${Date.now()}`;
    const [updated] = await db
      .update(propertyOwnerVerificationTable)
      .set({
        status: "approved",
        reviewedAt: new Date(),
        verificationCode: code,
      })
      .where(eq(propertyOwnerVerificationTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  if (decision === "reject") {
    const [updated] = await db
      .update(propertyOwnerVerificationTable)
      .set({
        status: "rejected",
        reviewedAt: new Date(),
      })
      .where(eq(propertyOwnerVerificationTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  return res.status(400).json({ error: "Invalid decision" });
}

/* -------------------------------------------------------
   4. PUBLIC VERIFICATION CONTROLLER
------------------------------------------------------- */

export async function verifyPropertyOwnerVerification(req: Request, res: Response) {
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(propertyOwnerVerificationTable)
    .where(eq(propertyOwnerVerificationTable.id, docId))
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
      ownerFullName: doc.ownerFullName,
      propertyAddress: doc.propertyAddress,
      proofOfOwnershipType: doc.proofOfOwnershipType,
      proofOfOwnershipRef: doc.proofOfOwnershipRef,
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

export function mountPropertyOwnerVerificationRoutes(appRouter: Router, adminRouter: Router, publicRouter: Router) {
  // MEMBER ROUTES
  appRouter.post("/documents/property-owner-verification", requireAuth, createPropertyOwnerVerification);
  appRouter.get("/documents/property-owner-verification/:id", requireAuth, getPropertyOwnerVerificationById);

  // ADMIN ROUTES
  adminRouter.post("/documents/property-owner-verification/:id/review", requireStaff, reviewPropertyOwnerVerification);

  // PUBLIC ROUTES
  publicRouter.get("/verify/property-owner-verification/:id", verifyPropertyOwnerVerification);
}
