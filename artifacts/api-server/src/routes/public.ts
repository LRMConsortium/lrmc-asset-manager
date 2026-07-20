import { Router, type IRouter } from "express";
import { verifyMembership } from "../controllers/membershipVerificationController";
import { verifyProofOfStay } from "../controllers/proofOfStayVerificationController";

const router: IRouter = Router();

router.get("/verify/membership/:id", verifyMembership);
router.get("/verify/proof-of-stay/:id", verifyProofOfStay);

export default router;
