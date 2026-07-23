import crypto from "crypto";

const VERIFY_TTL_MS        = 1000 * 60 * 60 * 24;      // 24h
const RESET_TTL_MS         = 1000 * 60 * 60;           // 1h
const MOBILE_SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days

export function generateRawToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function hashToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function expiryFor(purpose: "verify_email" | "reset_password" | "mobile_session"): Date {
  const ttls: Record<string, number> = {
    verify_email:    VERIFY_TTL_MS,
    reset_password:  RESET_TTL_MS,
    mobile_session:  MOBILE_SESSION_TTL_MS,
  };
  return new Date(Date.now() + (ttls[purpose] ?? VERIFY_TTL_MS));
}
