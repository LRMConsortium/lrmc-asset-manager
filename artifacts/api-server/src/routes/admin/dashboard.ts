import { Router } from "express";
import { requireAuth } from "../../middlewares/auth";
import { requirePermission } from "../../middlewares/requirePermission";
import { getDashboardSummary } from "../../dashboard/dashboardService";

const router = Router();

// GET /admin/dashboard/summary
router.get(
  "/dashboard/summary",
  requireAuth,
  requirePermission("view_admin_dashboard"),
  async (req, res) => {
    try {
      const summary = await getDashboardSummary();
      res.json(summary);
    } catch (err) {
      console.error("Dashboard summary error:", err);
      res.status(500).json({ error: "Failed to load dashboard summary." });
    }
  }
);

export default router;
