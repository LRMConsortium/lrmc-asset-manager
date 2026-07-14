/**
 * Flutterwave API client for mobile money payments.
 * Uses the Payment Links API (v3/payments) which presents a Flutterwave-hosted
 * checkout page with mobile money as the primary option.
 */

const FLW_BASE = "https://api.flutterwave.com/v3";

export function isFlutterwaveConfigured(): boolean {
  return Boolean(process.env.FLUTTERWAVE_SECRET_KEY);
}

function getSecretKey(): string {
  const key = process.env.FLUTTERWAVE_SECRET_KEY;
  if (!key) throw new Error("FLUTTERWAVE_SECRET_KEY environment variable is not set");
  return key;
}

export function getFlutterwaveWebhookSecret(): string {
  return process.env.FLUTTERWAVE_WEBHOOK_SECRET ?? "";
}

export interface FlutterwavePaymentLinkInput {
  /** Unique transaction reference — store this to match the webhook confirmation */
  txRef: string;
  /** Amount in USD (dollars, not cents) */
  amountUsd: number;
  customerEmail: string;
  customerName: string;
  /** Phone number in international format, e.g. +220123456 */
  customerPhone: string;
  description: string;
  redirectUrl: string;
  meta?: Record<string, string>;
}

/**
 * Creates a Flutterwave-hosted payment link.
 * Mobile money (West Africa networks) is listed first in payment_options so
 * it appears as the default method on the checkout page.
 */
export async function createFlutterwavePaymentLink(
  input: FlutterwavePaymentLinkInput,
): Promise<string> {
  const res = await fetch(`${FLW_BASE}/payments`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getSecretKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      tx_ref: input.txRef,
      amount: input.amountUsd,
      currency: "USD",
      redirect_url: input.redirectUrl,
      // Mobile money networks listed first so they are the default on the page.
      // Covers Ghana, Uganda, Rwanda, Tanzania, Zambia, and French-speaking
      // West Africa (Senegal, Ivory Coast, etc.). Card/USSD available as backup.
      payment_options: "mobilemoneygha,mobilemoneyug,mobilemoneyfrancophone,mpesa,ussd,card",
      customer: {
        email: input.customerEmail,
        phonenumber: input.customerPhone,
        name: input.customerName,
      },
      customizations: {
        title: "LRMC Consortium",
        description: input.description,
        logo: "",
      },
      meta: input.meta ?? {},
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Flutterwave payment link creation failed: ${res.status} ${body}`);
  }

  const data = (await res.json()) as { status: string; data?: { link?: string } };
  if (data.status !== "success" || !data.data?.link) {
    throw new Error(`Flutterwave API returned unexpected response: ${JSON.stringify(data)}`);
  }

  return data.data.link;
}

export interface FlutterwaveVerifyResult {
  /** "successful" | "failed" | "pending" */
  status: string;
  txRef: string;
  /** Amount charged in the transaction's currency */
  amount: number;
  currency: string;
  flwRef: string;
}

/**
 * Verifies a completed Flutterwave transaction by calling the verify endpoint.
 * Always call this before fulfilling an order — never trust webhook body alone.
 */
export async function verifyFlutterwaveTransaction(
  transactionId: string | number,
): Promise<FlutterwaveVerifyResult> {
  const res = await fetch(`${FLW_BASE}/transactions/${transactionId}/verify`, {
    headers: { Authorization: `Bearer ${getSecretKey()}` },
  });

  if (!res.ok) {
    throw new Error(`Flutterwave verify request failed: ${res.status}`);
  }

  const data = (await res.json()) as {
    status: string;
    data?: {
      status: string;
      tx_ref: string;
      amount: number;
      currency: string;
      flw_ref: string;
    };
  };

  if (data.status !== "success" || !data.data) {
    throw new Error(`Flutterwave verify API error: ${JSON.stringify(data)}`);
  }

  return {
    status: data.data.status,
    txRef: data.data.tx_ref,
    amount: data.data.amount,
    currency: data.data.currency,
    flwRef: data.data.flw_ref,
  };
}
