import type { RequestHandler } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";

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

export const requireAuth: RequestHandler = async (req, res, next) => {
  if (!req.session.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }
  if (!(await isSessionStillValid(req))) {
    req.session.destroy(() => {});
    res.status(401).json({ error: "Session expired, please sign in again" });
    return;
  }
  next();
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
