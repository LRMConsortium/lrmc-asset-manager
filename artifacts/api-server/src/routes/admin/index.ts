import { Router } from "express";
import dashboardRouter from "./dashboard";
import { requireAdmin } from "../../middlewares/auth";
import {
  listMemberships,
  getMembershipById,
  reviewMembershipKyc,
  activateMembership,
  suspendMembership,
  reinstateMembership,
  rejectMembership,
} from "../../controllers/admin/membershipsAdminController";
import { reviewProofOfStay } from "../../controllers/admin/proofOfStayAdminController";

const router = Router();

// Dashboard
router.use(dashboardRouter);

// Memberships (admin)
router.get("/memberships", requireAdmin, listMemberships);
router.get("/memberships/:id", requireAdmin, getMembershipById);
router.post("/memberships/:id/kyc-review", requireAdmin, reviewMembershipKyc);
router.post("/memberships/:id/activate", requireAdmin, activateMembership);
router.post("/memberships/:id/suspend", requireAdmin, suspendMembership);
router.post("/memberships/:id/reinstate", requireAdmin, reinstateMembership);
router.post("/memberships/:id/reject", requireAdmin, rejectMembership);

// Proof of Stay (admin)
router.post("/documents/proof-of-stay/:id/review", requireAdmin, reviewProofOfStay);

export default router;
