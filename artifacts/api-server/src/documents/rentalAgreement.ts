/**
 * RENTAL AGREEMENT DOCUMENT — FULL IMPLEMENTATION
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

export const rentalAgreementTable = pgTable("rental_agreement", {
  id: serial("id").primaryKey(),
  membershipId: integer("membership_id").notNull(),
  userId: integer("user_id").notNull(),
  status: varchar("status", { length: 32 }).notNull().default("pending"), // pending | approved | rejected

  // Rental details
  propertyAddress: text("property_address").notNull(),
  landlordName: varchar("landlord_name", { length: 256 }).notNull(),
  landlordPhone: varchar("landlord_phone", { length: 64 }).notNull(),
  landlordEmail: varchar("landlord_email", { length: 256 }).notNull(),

  leaseStartDate: varchar("lease_start_date", { length: 32 }).notNull(),
  leaseEndDate: varchar("lease_end_date", { length: 32 }).notNull(),
  monthlyRent: integer("monthly_rent").notNull(),

  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  verificationCode: varchar("verification_code", { length: 64 }),
});

/* -------------------------------------------------------
   2. MEMBER CONTROLLERS
------------------------------------------------------- */

export async function createRentalAgreement(req: Request, res: Response) {
  const userId = req.session!.userId;
  const {
    propertyAddress,
    landlordName,
    landlordPhone,
    landlordEmail,
    leaseStartDate,
    leaseEndDate,
    monthlyRent,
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
    .insert(rentalAgreementTable)
    .values({
      membershipId: membership.id,
      userId,
      status: "pending",
      propertyAddress,
      landlordName,
      landlordPhone,
      landlordEmail,
      leaseStartDate,
      leaseEndDate,
      monthlyRent,
    })
    .returning();

  return res.json({ document: doc });
}

export async function getRentalAgreementById(req: Request, res: Response) {
  const userId = req.session!.userId;
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(rentalAgreementTable)
    .where(eq(rentalAgreementTable.id, docId))
    .limit(1);

  if (!doc || doc.userId !== userId) {
    return res.status(404).json({ error: "Document not found" });
  }

  return res.json({ document: doc });
}

/* -------------------------------------------------------
   3. ADMIN CONTROLLER
------------------------------------------------------- */

export async function reviewRentalAgreement(req: Request, res: Response) {
  const docId = Number(req.params.id);
  const { decision } = req.body; // "approve" | "reject"

  const [doc] = await db
    .select()
    .from(rentalAgreementTable)
    .where(eq(rentalAgreementTable.id, docId))
    .limit(1);

  if (!doc) {
    return res.status(404).json({ error: "Document not found" });
  }

  if (decision === "approve") {
    const code = `RA-${doc.id}-${Date.now()}`;
    const [updated] = await db
      .update(rentalAgreementTable)
      .set({
        status: "approved",
        reviewedAt: new Date(),
        verificationCode: code,
      })
      .where(eq(rentalAgreementTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  if (decision === "reject") {
    const [updated] = await db
      .update(rentalAgreementTable)
      .set({
        status: "rejected",
        reviewedAt: new Date(),
      })
      .where(eq(rentalAgreementTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  return res.status(400).json({ error: "Invalid decision" });
}

/* -------------------------------------------------------
   4. PUBLIC VERIFICATION CONTROLLER
------------------------------------------------------- */

export async function verifyRentalAgreement(req: Request, res: Response) {
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(rentalAgreementTable)
    .where(eq(rentalAgreementTable.id, docId))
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
      propertyAddress: doc.propertyAddress,
      landlordName: doc.landlordName,
      leaseStartDate: doc.leaseStartDate,
      leaseEndDate: doc.leaseEndDate,
      monthlyRent: doc.monthlyRent,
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

export function mountRentalAgreementRoutes(appRouter: Router, adminRouter: Router, publicRouter: Router) {
  // MEMBER ROUTES
  appRouter.post("/documents/rental-agreement", requireAuth, createRentalAgreement);
  appRouter.get("/documents/rental-agreement/:id", requireAuth, getRentalAgreementById);

  // ADMIN ROUTES
  adminRouter.post("/documents/rental-agreement/:id/review", requireStaff, reviewRentalAgreement);

  // PUBLIC ROUTES
  publicRouter.get("/verify/rental-agreement/:id", verifyRentalAgreement);
}
