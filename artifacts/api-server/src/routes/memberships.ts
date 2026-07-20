import { Router, type IRouter } from "express";
import { requireAuth, requireAdmin } from "../middlewares/auth";
import {
  listMemberships,
  createMembership,
  getMyMembership,
  getMembership,
  updateMembership,
  checkoutMembership,
  mobileMoneyCheckout,
  submitMembershipKyc,
  reviewMembershipKyc,
  getMyMembershipCertificate,
} from "../controllers/membershipsController";
import { requireApprovedMembership } from "../middlewares/requireApprovedMembership";
import { createProofOfStay, getProofOfStayById } from "../controllers/proofOfStayController";

const router: IRouter = Router();

router.get("/memberships", requireAdmin, listMemberships);
router.post("/memberships", requireAuth, createMembership);
router.get("/memberships/me", requireAuth, getMyMembership);
router.get("/memberships/me/certificate", requireAuth, requireApprovedMembership, getMyMembershipCertificate);
router.get("/memberships/:id", requireAdmin, getMembership);
router.patch("/memberships/:id", requireAdmin, updateMembership);
router.post("/memberships/:id/checkout", requireAuth, checkoutMembership);
router.post("/memberships/:id/mobile-money-checkout", requireAuth, mobileMoneyCheckout);
router.post("/memberships/:id/kyc", requireAuth, submitMembershipKyc);
router.patch("/memberships/:id/kyc", requireAdmin, reviewMembershipKyc);

router.post("/documents/proof-of-stay", requireAuth, createProofOfStay);
router.get("/documents/proof-of-stay/:id", requireAuth, getProofOfStayById);

export default router;
