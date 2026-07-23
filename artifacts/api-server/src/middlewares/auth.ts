import type { RequestHandler } from "express";
import { and, eq, gt } from "drizzle-orm";
import { db, usersTable, authTokensTable } from "@workspace/db";
import { hashToken } from "../lib/tokens";

/**
 * Confirms the session's userId still maps to a live, current session.
 * A password reset bumps the user's sessionVersion, which invalidates every
 * previously issued session (including the one performing the reset, once
 * re-authenticated) without needing to enumerate a session store.
 */
async function isSessionStillValid(req: Parameters<RequestHandler>[0]) {
  if (!req.session.userId) return false;

  const [user] = await db
    .select({ sessionVersion: usersTable.sessionVersion, role: usersTable.role })
    .from(usersTable)
    .where(eq(usersTable.id, req.session.userId));

  if (!user || user.sessionVersion !== req.session.sessionVersion) return false;

  // Re-sync the cached role on every request so that a role change (e.g. admin
  // demotion) takes effect immediately rather than waiting for the session to
  // expire.  The session is already saved by express-session after the
  // response, so mutating req.session here is sufficient.
  if (user.role !== req.session.role) {
    req.session.role = user.role as "founder" | "admin" | "executive" | "hq" | "staff" | "member" | "guest";
  }

  return true;
}

/**
 * Resolves a Bearer token from the Authorization header against the
 * authTokensTable (purpose = mobile_session).  When valid, populates
 * req.session fields so all downstream middleware/routes work identically
 * to cookie-based sessions.  Returns true when the token was accepted.
 */
async function resolveBearer(req: Parameters<RequestHandler>[0]): Promise<boolean> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) return false;

  const rawToken = authHeader.slice(7).trim();
  if (!rawToken) return false;

  const tokenHash = hashToken(rawToken);
  const now = new Date();

  const [tokenRow] = await db
    .select({ userId: authTokensTable.userId })
    .from(authTokensTable)
    .where(
      and(
        eq(authTokensTable.tokenHash, tokenHash),
        eq(authTokensTable.purpose, "mobile_session"),
        gt(authTokensTable.expiresAt, now),
      ),
    );

  if (!tokenRow) return false;

  const [user] = await db
    .select({ id: usersTable.id, role: usersTable.role, sessionVersion: usersTable.sessionVersion })
    .from(usersTable)
    .where(eq(usersTable.id, tokenRow.userId));

  if (!user) return false;

  // Populate session-like fields so all downstream guards/routes work uniformly.
  req.session.userId         = user.id;
  req.session.role           = user.role as typeof req.session.role;
  req.session.sessionVersion = user.sessionVersion;

  return true;
}

export const requireAuth: RequestHandler = async (req, res, next) => {
  // 1. Cookie-based session
  if (req.session.userId) {
    if (!(await isSessionStillValid(req))) {
      req.session.destroy(() => {});
      res.status(401).json({ error: "Session expired, please sign in again" });
      return;
    }
    next();
    return;
  }

  // 2. Bearer token (mobile clients)
  if (await resolveBearer(req)) {
    next();
    return;
  }

  res.status(401).json({ error: "Not authenticated" });
};

export const requireAdmin: RequestHandler = async (req, res, next) => {
  if (!req.session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  if (!(await isSessionStillValid(req))) {
    req.session.destroy(() => {});
    res.status(401).json({ error: "Session expired, please sign in again" });
    return;
  }
  if (
    req.session.role !== "admin" &&
    req.session.role !== "founder" &&
    req.session.role !== "executive"
  ) {
    res.status(403).json({ error: "Admin access required" });
    return;
  }
  next();
};

export const requireFounder: RequestHandler = async (req, res, next) => {
  if (!req.session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  if (!(await isSessionStillValid(req))) {
    req.session.destroy(() => {});
    res.status(401).json({ error: "Session expired, please sign in again" });
    return;
  }
  if (req.session.role !== "founder") {
    res.status(403).json({ error: "Founder access required" });
    return;
  }
  next();
};

export const requireExecutive: RequestHandler = async (req, res, next) => {
  if (!req.session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  if (!(await isSessionStillValid(req))) {
    req.session.destroy(() => {});
    res.status(401).json({ error: "Session expired, please sign in again" });
    return;
  }
  if (
    req.session.role !== "admin" &&
    req.session.role !== "founder" &&
    req.session.role !== "executive"
  ) {
    res.status(403).json({ error: "Executive access required" });
    return;
  }
  next();
};

export const requireMember: RequestHandler = async (req, res, next) => {
  if (!req.session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  if (!(await isSessionStillValid(req))) {
    req.session.destroy(() => {});
    res.status(401).json({ error: "Session expired, please sign in again" });
    return;
  }
  if (
    req.session.role !== "member" &&
    req.session.role !== "staff" &&
    req.session.role !== "hq" &&
    req.session.role !== "admin" &&
    req.session.role !== "executive" &&
    req.session.role !== "founder"
  ) {
    res.status(403).json({ error: "Member access required" });
    return;
  }
  next();
};

export const requireStaff: RequestHandler = async (req, res, next) => {
  if (!req.session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  if (!(await isSessionStillValid(req))) {
    req.session.destroy(() => {});
    res.status(401).json({ error: "Session expired, please sign in again" });
    return;
  }
  if (
    req.session.role !== "staff" &&
    req.session.role !== "hq" &&
    req.session.role !== "admin" &&
    req.session.role !== "executive" &&
    req.session.role !== "founder"
  ) {
    res.status(403).json({ error: "Staff access required" });
    return;
  }
  next();
};
