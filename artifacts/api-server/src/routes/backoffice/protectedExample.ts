import { Router } from "express";
import { checkPermission } from "../../rbac/checkPermission";

const router = Router();

// Example protected route — replace or duplicate as needed
router.get(
  "/finance/overview",
  checkPermission("view_finance"),
  async (req, res) => {
    res.json({ data: "Finance overview accessible." });
  }
);

router.post(
  "/compliance/resolve",
  checkPermission("resolve_compliance"),
  async (req, res) => {
    res.json({ success: true });
  }
);

router.get(
  "/settings",
  checkPermission("view_settings"),
  async (req, res) => {
    res.json({ data: "Settings accessible." });
  }
);

export default router;
