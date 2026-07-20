import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { createProofOfStay, getProofOfStayById } from "../controllers/proofOfStayController";

const router = Router();

// Member creates a Proof of Stay request
router.post("/proof-of-stay", requireAuth, createProofOfStay);

// Member retrieves their Proof of Stay document
router.get("/proof-of-stay/:id", requireAuth, getProofOfStayById);

export default router;
