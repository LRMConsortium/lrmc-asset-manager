import { Request, Response } from "express";
import { db, proofOfStayTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export async function reviewProofOfStay(req: Request, res: Response) {
  const docId = Number(req.params.id);
  const { decision } = req.body; // "approve" | "reject"

  const [doc] = await db
    .select()
    .from(proofOfStayTable)
    .where(eq(proofOfStayTable.id, docId))
    .limit(1);

  if (!doc) {
    return res.status(404).json({ error: "Document not found" });
  }

  if (decision === "approve") {
    const code = `POS-${doc.id}-${Date.now()}`;
    const [updated] = await db
      .update(proofOfStayTable)
      .set({
        status: "approved",
        reviewedAt: new Date(),
        verificationCode: code,
      })
      .where(eq(proofOfStayTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  if (decision === "reject") {
    const [updated] = await db
      .update(proofOfStayTable)
      .set({
        status: "rejected",
        reviewedAt: new Date(),
      })
      .where(eq(proofOfStayTable.id, docId))
      .returning();

    return res.json({ document: updated });
  }

  return res.status(400).json({ error: "Invalid decision" });
}
