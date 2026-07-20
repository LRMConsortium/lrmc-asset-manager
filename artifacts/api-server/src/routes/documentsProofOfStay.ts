import { Router } from "express";
import { requireAdmin } from "../middlewares/auth";
import { reviewProofOfStay } from "../controllers/admin/proofOfStayAdminController";
import { verifyProofOfStay } from "../controllers/proofOfStayVerificationController";

const router = Router();

// ADMIN: Review Proof of Stay document
router.post("/proof-of-stay/:id/review", requireAdmin, reviewProofOfStay);

// PUBLIC: Verify Proof of Stay document
router.get("/proof-of-stay/:id/verify", verifyProofOfStay);

export default router;
