/**
 * HQ AGGREGATOR — Member summary + Admin pending queue
 * Powers the LRMC Document HQ page and admin review centre.
 */

import { Router, Request, Response } from "express";
import { db, usersTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { requireAuth, requireAdmin } from "../middlewares/auth";
import { hostConfirmationTable } from "./hostConfirmation";
import { rentalAgreementTable } from "./rentalAgreement";
import { tenantIntakeTable } from "./tenantIntake";
import { propertyOwnerVerificationTable } from "./propertyOwnerVerification";
import { residencyConfirmationTable } from "./residencyConfirmation";
import { employmentVerificationTable } from "./employmentVerification";
import { identityConfirmationTable } from "./identityConfirmation";
import { maritalStatusVerificationTable } from "./maritalStatusVerification";
import { birthRecordConfirmationTable } from "./birthRecordConfirmation";
import { criminalBackgroundCheckTable } from "./criminalBackgroundCheck";

/* -------------------------------------------------------
   1. MEMBER — all my submissions, categorised by type
------------------------------------------------------- */

export async function getMyHqSummary(req: Request, res: Response) {
  const userId = req.session!.userId;

  const [
    hostConfirmation,
    rentalAgreement,
    tenantIntake,
    propertyOwnerVerification,
    residencyConfirmation,
    employmentVerification,
    identityConfirmation,
    maritalStatusVerification,
    birthRecordConfirmation,
    criminalBackgroundCheck,
  ] = await Promise.all([
    db.select().from(hostConfirmationTable).where(eq(hostConfirmationTable.userId, userId)),
    db.select().from(rentalAgreementTable).where(eq(rentalAgreementTable.userId, userId)),
    db.select().from(tenantIntakeTable).where(eq(tenantIntakeTable.userId, userId)),
    db.select().from(propertyOwnerVerificationTable).where(eq(propertyOwnerVerificationTable.userId, userId)),
    db.select().from(residencyConfirmationTable).where(eq(residencyConfirmationTable.userId, userId)),
    db.select().from(employmentVerificationTable).where(eq(employmentVerificationTable.userId, userId)),
    db.select().from(identityConfirmationTable).where(eq(identityConfirmationTable.userId, userId)),
    db.select().from(maritalStatusVerificationTable).where(eq(maritalStatusVerificationTable.userId, userId)),
    db.select().from(birthRecordConfirmationTable).where(eq(birthRecordConfirmationTable.userId, userId)),
    db.select().from(criminalBackgroundCheckTable).where(eq(criminalBackgroundCheckTable.userId, userId)),
  ]);

  return res.json({
    summary: {
      hostConfirmation,
      rentalAgreement,
      tenantIntake,
      propertyOwnerVerification,
      residencyConfirmation,
      employmentVerification,
      identityConfirmation,
      maritalStatusVerification,
      birthRecordConfirmation,
      criminalBackgroundCheck,
    },
  });
}

/* -------------------------------------------------------
   2. ADMIN — all pending docs across all types
------------------------------------------------------- */

export async function getAllPendingDocuments(req: Request, res: Response) {
  const [h, ra, ti, pov, rc, ev, ic, msv, brc, cbc] = await Promise.all([
    db.select().from(hostConfirmationTable).where(eq(hostConfirmationTable.status, "pending")),
    db.select().from(rentalAgreementTable).where(eq(rentalAgreementTable.status, "pending")),
    db.select().from(tenantIntakeTable).where(eq(tenantIntakeTable.status, "pending")),
    db.select().from(propertyOwnerVerificationTable).where(eq(propertyOwnerVerificationTable.status, "pending")),
    db.select().from(residencyConfirmationTable).where(eq(residencyConfirmationTable.status, "pending")),
    db.select().from(employmentVerificationTable).where(eq(employmentVerificationTable.status, "pending")),
    db.select().from(identityConfirmationTable).where(eq(identityConfirmationTable.status, "pending")),
    db.select().from(maritalStatusVerificationTable).where(eq(maritalStatusVerificationTable.status, "pending")),
    db.select().from(birthRecordConfirmationTable).where(eq(birthRecordConfirmationTable.status, "pending")),
    db.select().from(criminalBackgroundCheckTable).where(eq(criminalBackgroundCheckTable.status, "pending")),
  ]);

  const tagged = [
    ...h.map((d) => ({ ...d, docType: "Host Confirmation", slug: "host-confirmation", label: (d as any).hostFullName })),
    ...ra.map((d) => ({ ...d, docType: "Rental Agreement", slug: "rental-agreement", label: (d as any).propertyAddress })),
    ...ti.map((d) => ({ ...d, docType: "Tenant Intake", slug: "tenant-intake", label: (d as any).tenantFullName })),
    ...pov.map((d) => ({ ...d, docType: "Property Owner Verification", slug: "property-owner-verification", label: (d as any).ownerFullName })),
    ...rc.map((d) => ({ ...d, docType: "Residency Confirmation", slug: "residency-confirmation", label: (d as any).residenceAddress })),
    ...ev.map((d) => ({ ...d, docType: "Employment Verification", slug: "employment-verification", label: (d as any).employerName })),
    ...ic.map((d) => ({ ...d, docType: "Identity Confirmation", slug: "identity-confirmation", label: (d as any).legalFullName })),
    ...msv.map((d) => ({ ...d, docType: "Marital Status Verification", slug: "marital-status-verification", label: (d as any).maritalStatus })),
    ...brc.map((d) => ({ ...d, docType: "Birth Record Confirmation", slug: "birth-record-confirmation", label: (d as any).legalFullNameAtBirth })),
    ...cbc.map((d) => ({ ...d, docType: "Background Check", slug: "criminal-background-check", label: (d as any).certificateRef })),
  ];

  if (tagged.length === 0) return res.json({ pending: [] });

  const userIds = [...new Set(tagged.map((d) => d.userId))];
  const users = await db
    .select({ id: usersTable.id, fullName: usersTable.fullName })
    .from(usersTable)
    .where(inArray(usersTable.id, userIds));
  const userMap = Object.fromEntries(users.map((u) => [u.id, u.fullName]));

  const pending = tagged
    .map((d) => ({ ...d, memberName: userMap[d.userId] ?? "Unknown" }))
    .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());

  return res.json({ pending });
}

/* -------------------------------------------------------
   3. ROUTE MOUNTING
------------------------------------------------------- */

export function mountHqAggregatorRoutes(appRouter: Router, adminRouter: Router) {
  appRouter.get("/documents/member/summary", requireAuth, getMyHqSummary);
  adminRouter.get("/documents/hq/pending", requireAdmin, getAllPendingDocuments);
}
