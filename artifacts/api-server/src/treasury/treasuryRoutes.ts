/**
 * Treasury Engine — unified financial subsystem routes.
 *
 * RBAC model (institutional):
 *   Member   → read-only personal finance
 *   Staff    → flag risk events
 *   Admin    → operational control (overview, ledger, resolve risk, manual settle)
 *   Founder  → full control (allocate, adjust, batch settle)
 *
 * Every route emits a structured audit log entry.
 */
import { Router, type Request } from "express";
import { z } from "zod";
import {
  requireFounder,
  requireAdmin,
  requireStaff,
  requireMember,
} from "../middlewares/auth";
import { logger } from "../lib/logger";
import {
  getTreasuryOverview,
  getTreasuryLedger,
  allocateFunds,
  adjustBalance,
  getMemberFinanceSummary,
} from "./treasuryEngine";
import {
  getRiskEvents,
  flagRiskEvent,
  updateRiskEventStatus,
  getRiskAggregate,
  FlagRiskSchema,
} from "./riskEngine";
import {
  getSettlements,
  runBatchSettlement,
  manualSettle,
  getSettlementAggregate,
} from "./settlementEngine";

/* ── Audit helper ─────────────────────────────────────────────────────────── */

function audit(req: Request, action: string, detail?: Record<string, unknown>) {
  logger.info(
    {
      userId: req.session.userId,
      role: req.session.role,
      ip: req.ip,
      timestamp: new Date().toISOString(),
      action: `treasury_engine.${action}`,
      ...detail,
    },
    `Treasury Engine: ${action}`,
  );
}

/* ── Route mounting ───────────────────────────────────────────────────────── */

export function mountTreasuryEngineRoutes(router: Router): void {
  /* ─────────────────────────────────────────────────────────
     TREASURY — balance, ledger, allocation, adjustment
  ───────────────────────────────────────────────────────── */

  // GET /treasury/overview  →  requireAdmin (admin + founder)
  router.get("/treasury/overview", requireAdmin, async (req, res): Promise<void> => {
    try {
      audit(req, "overview.view");
      const overview = await getTreasuryOverview();
      res.json(overview);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // GET /treasury/ledger  →  requireAdmin
  router.get("/treasury/ledger", requireAdmin, async (req, res): Promise<void> => {
    try {
      audit(req, "ledger.view");
      const type = typeof req.query.type === "string" ? req.query.type : undefined;
      const ledger = await getTreasuryLedger(type);
      res.json({ ledger });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /treasury/allocate  →  requireFounder
  const AllocateSchema = z.object({
    sourceType: z.string().min(1),
    destType: z.string().min(1),
    amountCents: z.number().int().positive(),
    description: z.string().min(3),
  });

  router.post("/treasury/allocate", requireFounder, async (req, res): Promise<void> => {
    const parsed = AllocateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid allocation data", issues: parsed.error.issues });
      return;
    }
    try {
      const { sourceType, destType, amountCents, description } = parsed.data;
      await allocateFunds(sourceType, destType, amountCents, description);
      audit(req, "allocate", { sourceType, destType, amountCents });
      res.json({ ok: true, message: "Funds allocated successfully" });
    } catch (err: any) {
      res.status(422).json({ error: err.message });
    }
  });

  // POST /treasury/adjust  →  requireFounder
  const AdjustSchema = z.object({
    accountType: z.string().min(1),
    amountCents: z.number().int().positive(),
    description: z.string().min(3),
    direction: z.enum(["credit", "debit"]),
  });

  router.post("/treasury/adjust", requireFounder, async (req, res): Promise<void> => {
    const parsed = AdjustSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid adjustment data", issues: parsed.error.issues });
      return;
    }
    try {
      const { accountType, amountCents, description, direction } = parsed.data;
      await adjustBalance(accountType, amountCents, description, direction);
      audit(req, "adjust", { accountType, amountCents, direction });
      res.json({ ok: true, message: `Balance ${direction}ed successfully` });
    } catch (err: any) {
      res.status(422).json({ error: err.message });
    }
  });

  /* ─────────────────────────────────────────────────────────
     RISK — staff flags, admin resolves
  ───────────────────────────────────────────────────────── */

  // GET /treasury/risk/events  →  requireAdmin
  router.get("/treasury/risk/events", requireAdmin, async (req, res): Promise<void> => {
    try {
      audit(req, "risk.events.view");
      const status = typeof req.query.status === "string" ? req.query.status : undefined;
      const [events, aggregate] = await Promise.all([
        getRiskEvents(status),
        getRiskAggregate(),
      ]);
      res.json({ events, aggregate });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /treasury/risk/flag  →  requireStaff
  router.post("/treasury/risk/flag", requireStaff, async (req, res): Promise<void> => {
    const parsed = FlagRiskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid risk event data", issues: parsed.error.issues });
      return;
    }
    try {
      const event = await flagRiskEvent(parsed.data);
      audit(req, "risk.flag", { eventId: event.id, severity: parsed.data.severity });
      res.status(201).json(event);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /treasury/risk/resolve/:id  →  requireAdmin
  router.post("/treasury/risk/resolve/:id", requireAdmin, async (req, res): Promise<void> => {
    const id = Number(req.params.id);
    if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
    try {
      const event = await updateRiskEventStatus(id, "resolved");
      audit(req, "risk.resolve", { eventId: id });
      res.json(event);
    } catch (err: any) {
      res.status(err.message.includes("not found") ? 404 : 500).json({ error: err.message });
    }
  });

  // POST /treasury/risk/monitor/:id  →  requireAdmin
  router.post("/treasury/risk/monitor/:id", requireAdmin, async (req, res): Promise<void> => {
    const id = Number(req.params.id);
    if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
    try {
      const event = await updateRiskEventStatus(id, "monitoring");
      audit(req, "risk.monitor", { eventId: id });
      res.json(event);
    } catch (err: any) {
      res.status(err.message.includes("not found") ? 404 : 500).json({ error: err.message });
    }
  });

  /* ─────────────────────────────────────────────────────────
     SETTLEMENTS — admin manual, founder batch
  ───────────────────────────────────────────────────────── */

  // GET /treasury/settlements  →  requireAdmin
  router.get("/treasury/settlements", requireAdmin, async (req, res): Promise<void> => {
    try {
      audit(req, "settlements.view");
      const status = typeof req.query.status === "string" ? req.query.status : undefined;
      const [settlements, aggregate] = await Promise.all([
        getSettlements(status),
        getSettlementAggregate(),
      ]);
      res.json({ settlements, aggregate });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /treasury/settle/batch  →  requireFounder
  router.post("/treasury/settle/batch", requireFounder, async (req, res): Promise<void> => {
    try {
      const result = await runBatchSettlement();
      audit(req, "settle.batch", result);
      res.json({ ok: true, ...result });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST /treasury/settle/manual/:id  →  requireAdmin
  router.post("/treasury/settle/manual/:id", requireAdmin, async (req, res): Promise<void> => {
    const id = Number(req.params.id);
    if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
    try {
      const obligation = await manualSettle(id);
      audit(req, "settle.manual", { obligationId: id });
      res.json(obligation);
    } catch (err: any) {
      res.status(err.message.includes("not found") ? 404 : 500).json({ error: err.message });
    }
  });

  /* ─────────────────────────────────────────────────────────
     MEMBER — personal financial view (read-only)
  ───────────────────────────────────────────────────────── */

  // GET /treasury/member/summary  →  requireMember
  router.get("/treasury/member/summary", requireMember, async (req, res): Promise<void> => {
    try {
      audit(req, "member.summary.view");
      const summary = await getMemberFinanceSummary(req.session.userId!);
      res.json(summary);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });
}
