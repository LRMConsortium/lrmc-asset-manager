import { Router, type IRouter } from "express";
import { getFlutterwaveWebhookSecret } from "../lib/flutterwaveClient";
import { fulfillMobileMoneyyMembership } from "../lib/membershipFlutterwaveFulfillment";
import { logger } from "../lib/logger";

const router: IRouter = Router();

/**
 * POST /webhooks/flutterwave
 *
 * Flutterwave sends this after a charge.completed event. Authentication is
 * via the verif-hash header, which must match FLUTTERWAVE_WEBHOOK_SECRET.
 *
 * Unlike Stripe, Flutterwave verifies via a static header comparison (not
 * HMAC over the body), so express.json() body parsing is fine here.
 *
 * We always re-verify the transaction via the API before fulfilling — the
 * webhook body alone is not trusted.
 */
router.post("/webhooks/flutterwave", async (req, res): Promise<void> => {
  const secret = getFlutterwaveWebhookSecret();

  if (!secret) {
    logger.error("FLUTTERWAVE_WEBHOOK_SECRET is not set; refusing to process webhook");
    res.status(500).json({ error: "Webhook secret not configured" });
    return;
  }

  const hash = req.headers["verif-hash"];
  if (!hash || hash !== secret) {
    logger.warn({ hash: !!hash }, "Flutterwave webhook: invalid verif-hash");
    res.status(401).json({ error: "Invalid webhook signature" });
    return;
  }

  const event = req.body as {
    event?: string;
    data?: {
      id?: number;
      tx_ref?: string;
      status?: string;
    };
  };

  logger.info({ event: event.event, txRef: event.data?.tx_ref }, "Flutterwave webhook received");

  if (event.event === "charge.completed" && event.data?.status === "successful") {
    const { id: transactionId, tx_ref: txRef } = event.data;

    if (!transactionId || !txRef) {
      logger.warn(event.data, "Flutterwave webhook: missing transactionId or txRef");
      res.status(200).json({ received: true }); // still 200 so Flutterwave doesn't retry
      return;
    }

    try {
      await fulfillMobileMoneyyMembership(transactionId, txRef);
    } catch (err) {
      logger.error({ err, txRef, transactionId }, "Flutterwave fulfillment error");
      // Return 200 to prevent retries on logic errors; the logger captures the failure.
    }
  }

  res.status(200).json({ received: true });
});

export default router;
