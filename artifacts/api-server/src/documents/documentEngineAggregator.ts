/**
 * DOCUMENT ENGINE AGGREGATOR — Member summary + Staff pending queue + Executive aggregate
 *
 * Platform-wide subsystem serving all zones:
 *   Member   → GET /documents/engine/summary   (requireMember)
 *   Staff    → GET /documents/engine/pending    (requireStaff)
 *   Executive→ GET /documents/engine/aggregate  (requireExecutive)
 */

import { Router, Request, Response } from "express";
import { db, usersTable } from "@workspace/db";
import { eq, inArray } from "drizzle-orm";
import { requireMember, requireStaff, requireExecutive } from "../middlewares/auth";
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
   All document tables mapped by type — shared across handlers
------------------------------------------------------- */

const DOC_TABLES = [
  { table: hostConfirmationTable,              docType: "Host Confirmation",              slug: "host-confirmation",              labelKey: "hostFullName" },
  { table: rentalAgreementTable,               docType: "Rental Agreement",               slug: "rental-agreement",               labelKey: "propertyAddress" },
  { table: tenantIntakeTable,                  docType: "Tenant Intake",                  slug: "tenant-intake",                  labelKey: "tenantFullName" },
  { table: propertyOwnerVerificationTable,     docType: "Property Owner Verification",    slug: "property-owner-verification",    labelKey: "ownerFullName" },
  { table: residencyConfirmationTable,         docType: "Residency Confirmation",         slug: "residency-confirmation",         labelKey: "residenceAddress" },
  { table: employmentVerificationTable,        docType: "Employment Verification",        slug: "employment-verification",        labelKey: "employerName" },
  { table: identityConfirmationTable,          docType: "Identity Confirmation",          slug: "identity-confirmation",          labelKey: "legalFullName" },
  { table: maritalStatusVerificationTable,     docType: "Marital Status Verification",    slug: "marital-status-verification",    labelKey: "maritalStatus" },
  { table: birthRecordConfirmationTable,       docType: "Birth Record Confirmation",      slug: "birth-record-confirmation",      labelKey: "legalFullNameAtBirth" },
  { table: criminalBackgroundCheckTable,       docType: "Background Check",               slug: "criminal-background-check",      labelKey: "certificateRef" },
] as const;

/* -------------------------------------------------------
   1. MEMBER — all my submissions, categorised by type
      GET /documents/engine/summary  →  requireMember
------------------------------------------------------- */

export async function getDocumentEngineSummary(req: Request, res: Response) {
  const userId = req.session!.userId;

  const results = await Promise.all(
    DOC_TABLES.map(({ table }) => db.select().from(table).where(eq((table as any).userId, userId)))
  );

  const summary: Record<string, any[]> = {};
  DOC_TABLES.forEach(({ table }, i) => {
    // Use the Drizzle table name as the key (matches original shape)
    const key = (table as any)[Symbol.for("drizzle:Name")] ?? (table as any)._.name ?? String(i);
    summary[key] = results[i];
  });

  // Rebuild keyed summary matching original shape expected by the frontend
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
  ] = results;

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
   2. STAFF — all pending docs across all types
      GET /documents/engine/pending  →  requireStaff
------------------------------------------------------- */

export async function getAllPendingDocuments(req: Request, res: Response) {
  const results = await Promise.all(
    DOC_TABLES.map(({ table }) =>
      db.select().from(table).where(eq((table as any).status, "pending"))
    )
  );

  const tagged = DOC_TABLES.flatMap(({ docType, slug, labelKey }, i) =>
    results[i].map((d: any) => ({
      ...d,
      docType,
      slug,
      label: d[labelKey] ?? null,
    }))
  );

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
   3. EXECUTIVE — aggregate counts across all types & statuses
      GET /documents/engine/aggregate  →  requireExecutive
------------------------------------------------------- */

export async function getDocumentEngineAggregate(req: Request, res: Response) {
  const results = await Promise.all(
    DOC_TABLES.map(({ table }) => db.select().from(table))
  );

  const totals = { pending: 0, approved: 0, rejected: 0, total: 0 };
  const byType = DOC_TABLES.map(({ docType, slug }, i) => {
    const docs: any[] = results[i];
    const counts = {
      docType,
      slug,
      pending:  docs.filter((d) => d.status === "pending").length,
      approved: docs.filter((d) => d.status === "approved").length,
      rejected: docs.filter((d) => d.status === "rejected").length,
      total:    docs.length,
    };
    totals.pending  += counts.pending;
    totals.approved += counts.approved;
    totals.rejected += counts.rejected;
    totals.total    += counts.total;
    return counts;
  });

  return res.json({ aggregate: { totals, byType } });
}

/* -------------------------------------------------------
   4. ROUTE MOUNTING
      All routes live on the main appRouter — RBAC is enforced
      per-handler (member / staff / executive).
------------------------------------------------------- */

export function mountDocumentEngineRoutes(appRouter: Router) {
  // Member Portal — document submission summary
  appRouter.get("/documents/engine/summary",   requireMember,    getDocumentEngineSummary);

  // Staff Processing Layer — pending review queue
  appRouter.get("/documents/engine/pending",   requireStaff,     getAllPendingDocuments);

  // Executive Visibility Layer — aggregate across all types
  appRouter.get("/documents/engine/aggregate", requireExecutive, getDocumentEngineAggregate);
}
