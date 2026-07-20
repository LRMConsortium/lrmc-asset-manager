import { Router } from "express";
import dashboardRouter from "./dashboard";
import { requireAuth, requireAdmin } from "../../middlewares/auth";
import {
  listMemberships,
  getMembershipById,
  reviewMembershipKyc,
  activateMembership,
  suspendMembership,
  reinstateMembership,
  rejectMembership,
} from "../../controllers/admin/membershipsAdminController";

const router = Router();

// Dashboard
router.use(dashboardRouter);

// Memberships (admin)
router.get("/memberships", requireAuth, requireAdmin, listMemberships);
router.get("/memberships/:id", requireAuth, requireAdmin, getMembershipById);
router.post("/memberships/:id/kyc/review", requireAuth, requireAdmin, reviewMembershipKyc);
router.post("/memberships/:id/activate", requireAuth, requireAdmin, activateMembership);
router.post("/memberships/:id/suspend", requireAuth, requireAdmin, suspendMembership);
router.post("/memberships/:id/reinstate", requireAuth, requireAdmin, reinstateMembership);
router.post("/memberships/:id/reject", requireAuth, requireAdmin, rejectMembership);

export default router;
