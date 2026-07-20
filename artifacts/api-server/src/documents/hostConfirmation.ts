/**
 * HOST CONFIRMATION DOCUMENT — FULL IMPLEMENTATION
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

export const hostConfirmationTable = pgTable("host_confirmation", {
  id: serial("id").primaryKey(),
  membershipId: integer("membership_id").notNull(),
  userId: integer("user_id").notNull(),
  status: varchar("status", { length: 32 }).notNull().default("pending"), // pending | approved | rejected
  hostName: varchar("host_name", { length: 256 }).notNull(),
  hostPhone: varchar("host_phone", { length: 64 }).notNull(),
  hostEmail: varchar("host_email", { length: 256 }).notNull(),
  hostAddress: text("host_address").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  reviewedAt: timestamp("reviewed_at"),
  verificationCode: varchar("verification_code", { length: 64 }),
});

/* -------------------------------------------------------
   2. MEMBER CONTROLLERS
------------------------------------------------------- */

export async function createHostConfirmation(req: Request, res: Response) {
  const userId = req.session!.userId;
  const { hostName, hostPhone, hostEmail, hostAddress } = req.body;

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.userId, userId))
    .limit(1);

  if (!membership || membership.status !== "active") {
    return res.status(403).json({ error: "Active membership required" });
  }

  const [doc] = await db
    .insert(hostConfirmationTable)
    .values({
      membershipId: membership.id,
      userId,
      status: "pending",
      hostName,
      hostPhone,
      hostEmail,
      hostAddress,
    })
    .returning();

  return res.json({ document: doc });
}

export async function getHostConfirmationById(req: Request, res: Response) {
  const userId = req.session!.userId;
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(hostConfirmationTable)
    .where(eq(hostConfirmationTable.id, docId))
    .limit(1);

  if (!doc || doc.userId !== userId) {
    return res.status(404).json({ error: "Document not found" });
  }

  return res.json({ document: doc });
}

/* -------------------------------------------------------
   3. ADMIN CONTROLLER
------------------------------------------------------- */

export async function reviewHostConfirmation(req: Request, res: Response) {
  const docId = Number(req.params.id);
  const { decision } = req.body; // "approve" | "reject"

  const [doc] = await db
    .select()
    .from(hostConfirmationTable)
    .where(eq(hostConfirmationTable.id, docId))
    .limit(1);

  if (!doc) {
    return res.status(404).json({ error: "Document not found" });
  }

  if (decision === "approve") {
    const code = `HC-${doc.id}-${Date.now()}`;
    const [updated] = await db
      .update(hostConfirmationTable)
      .set({
        status: "approved",
        reviewedAt: new Date(),
        verificationCode: code,
      })
      .where(eq(hostConfirmationTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  if (decision === "reject") {
    const [updated] = await db
      .update(hostConfirmationTable)
      .set({
        status: "rejected",
        reviewedAt: new Date(),
      })
      .where(eq(hostConfirmationTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  return res.status(400).json({ error: "Invalid decision" });
}

/* -------------------------------------------------------
   4. PUBLIC VERIFICATION CONTROLLER
------------------------------------------------------- */

export async function verifyHostConfirmation(req: Request, res: Response) {
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(hostConfirmationTable)
    .where(eq(hostConfirmationTable.id, docId))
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
      hostName: doc.hostName,
      hostPhone: doc.hostPhone,
      hostEmail: doc.hostEmail,
      hostAddress: doc.hostAddress,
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

export function mountHostConfirmationRoutes(appRouter: Router, adminRouter: Router, publicRouter: Router) {
  // MEMBER ROUTES
  appRouter.post("/documents/host-confirmation", requireAuth, createHostConfirmation);
  appRouter.get("/documents/host-confirmation/:id", requireAuth, getHostConfirmationById);

  // ADMIN ROUTES
  adminRouter.post("/documents/host-confirmation/:id/review", requireAdmin, reviewHostConfirmation);

  // PUBLIC ROUTES
  publicRouter.get("/verify/host-confirmation/:id", verifyHostConfirmation);
}
