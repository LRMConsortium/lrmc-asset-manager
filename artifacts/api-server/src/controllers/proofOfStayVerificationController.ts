import { Request, Response } from "express";
import { db, proofOfStayTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export async function verifyProofOfStay(req: Request, res: Response) {
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(proofOfStayTable)
    .where(eq(proofOfStayTable.id, docId))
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
      stayAddress: doc.stayAddress,
      stayStartDate: doc.stayStartDate,
      stayEndDate: doc.stayEndDate,
      hostName: doc.hostName,
      status: doc.status,
      issuedAt: doc.createdAt,
      verifiedAt: new Date().toISOString(),
      verificationCode: doc.verificationCode,
    },
  });
}
