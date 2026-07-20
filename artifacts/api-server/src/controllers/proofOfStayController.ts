import { Request, Response } from "express";
import { db, proofOfStayTable, membershipsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export async function createProofOfStay(req: Request, res: Response) {
  const userId = req.session!.userId;
  const { stayAddress, stayStartDate, stayEndDate, hostName, hostPhone, hostEmail } = req.body;

  const [membership] = await db
    .select()
    .from(membershipsTable)
    .where(eq(membershipsTable.userId, userId))
    .limit(1);

  if (!membership || membership.status !== "active") {
    return res.status(403).json({ error: "Active membership required" });
  }

  const [doc] = await db
    .insert(proofOfStayTable)
    .values({
      membershipId: membership.id,
      userId,
      status: "pending",
      stayAddress,
      stayStartDate,
      stayEndDate,
      hostName,
      hostPhone,
      hostEmail,
    })
    .returning();

  return res.json({ document: doc });
}

export async function getProofOfStayById(req: Request, res: Response) {
  const userId = req.session!.userId;
  const docId = Number(req.params.id);

  const [doc] = await db
    .select()
    .from(proofOfStayTable)
    .where(eq(proofOfStayTable.id, docId))
    .limit(1);

  if (!doc || doc.userId !== userId) {
    return res.status(404).json({ error: "Document not found" });
  }

  return res.json({ document: doc });
}
