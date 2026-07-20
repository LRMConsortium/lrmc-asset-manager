import { Router, type IRouter } from "express";
import { verifyMembership } from "../controllers/membershipVerificationController";

const router: IRouter = Router();

router.get("/verify/membership/:id", verifyMembership);

export default router;
