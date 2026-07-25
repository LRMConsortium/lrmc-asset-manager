import { Router, type IRouter } from "express";
import { eq, or } from "drizzle-orm";
import { db, driversTable, ridesTable } from "@workspace/db";
import {
  ListDriversResponse,
  CreateDriverBody,
  CreateDriverResponse,
  UpdateDriverParams,
  UpdateDriverBody,
  UpdateDriverResponse,
  ListRidesResponse,
  CreateRideBody,
  CreateRideResponse,
  UpdateRideParams,
  UpdateRideBody,
  UpdateRideResponse,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/auth";
import { requireApprovedMembership } from "../middlewares/requireApprovedMembership";

const router: IRouter = Router();

// ── Drivers ─────────────────────────────────────────────────────────────────

/** List all drivers (admin sees all, others see only their own) */
router.get("/drivers", requireAuth, async (req, res): Promise<void> => {
  const rows =
    req.session.role === "admin" || req.session.role === "founder" || req.session.role === "executive"
      ? await db.select().from(driversTable)
      : await db.select().from(driversTable).where(eq(driversTable.userId, req.session.userId!));
  res.json(ListDriversResponse.parse(rows));
});

/** Get the current user's driver profile (null if not registered as a driver) */
router.get("/drivers/me", requireAuth, async (req, res): Promise<void> => {
  const [driver] = await db
    .select()
    .from(driversTable)
    .where(eq(driversTable.userId, req.session.userId!));
  res.json(driver ?? null);
});

/** Register as a driver */
router.post("/drivers", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateDriverBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  // Prevent duplicate driver profiles
  const [existing] = await db
    .select()
    .from(driversTable)
    .where(eq(driversTable.userId, req.session.userId!));
  if (existing) {
    res.status(409).json({ error: "You are already registered as a driver" });
    return;
  }

  const [driver] = await db
    .insert(driversTable)
    .values({ ...parsed.data, userId: req.session.userId! })
    .returning();

  res.status(201).json(CreateDriverResponse.parse(driver));
});

/** Update driver status (admin only for status changes; driver can update vehicleInfo) */
router.patch("/drivers/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateDriverParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateDriverBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(driversTable)
    .where(eq(driversTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Driver not found" });
    return;
  }

  const isAdmin =
    req.session.role === "admin" ||
    req.session.role === "founder" ||
    req.session.role === "executive";
  const isOwner = existing.userId === req.session.userId;

  if (!isAdmin && !isOwner) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  if (parsed.data.status !== undefined && !isAdmin) {
    res.status(403).json({ error: "Only admins can change driver status" });
    return;
  }

  const [driver] = await db
    .update(driversTable)
    .set(parsed.data)
    .where(eq(driversTable.id, params.data.id))
    .returning();

  res.json(UpdateDriverResponse.parse(driver));
});

// ── Rides ────────────────────────────────────────────────────────────────────

/**
 * GET /rides
 * - Admin: all rides
 * - Registered driver: all "requested" rides (so they can accept) + their own assigned rides
 * - Rider: only their own rides
 */
router.get("/rides", requireAuth, requireApprovedMembership, async (req, res): Promise<void> => {
  const isAdmin =
    req.session.role === "admin" ||
    req.session.role === "founder" ||
    req.session.role === "executive";

  if (isAdmin) {
    const rows = await db.select().from(ridesTable);
    res.json(ListRidesResponse.parse(rows));
    return;
  }

  // Check if user is a driver
  const [driverRecord] = await db
    .select()
    .from(driversTable)
    .where(eq(driversTable.userId, req.session.userId!));

  if (driverRecord) {
    // Drivers see: all open requests (to pick up) + rides assigned to them
    const rows = await db
      .select()
      .from(ridesTable)
      .where(
        or(
          eq(ridesTable.status, "requested"),
          eq(ridesTable.driverId, driverRecord.id),
        ),
      );
    res.json(ListRidesResponse.parse(rows));
    return;
  }

  // Regular rider sees only their own rides
  const rows = await db
    .select()
    .from(ridesTable)
    .where(eq(ridesTable.riderId, req.session.userId!));
  res.json(ListRidesResponse.parse(rows));
});

/** Book a ride (creates a new ride request) */
router.post("/rides", requireAuth, async (req, res): Promise<void> => {
  const parsed = CreateRideBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [ride] = await db
    .insert(ridesTable)
    .values({ ...parsed.data, riderId: req.session.userId! })
    .returning();

  res.status(201).json(CreateRideResponse.parse(ride));
});

/**
 * PATCH /rides/:id
 *
 * Permissions:
 *   Admin       — anything
 *   Rider       — cancel only (status → cancelled, while requested or accepted)
 *   Any driver  — accept a "requested" ride (set status=accepted + driverId=own id)
 *   Assigned driver — advance their active trip (in_progress → completed)
 */
router.patch("/rides/:id", requireAuth, async (req, res): Promise<void> => {
  const params = UpdateRideParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateRideBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(ridesTable)
    .where(eq(ridesTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Ride not found" });
    return;
  }

  const isAdmin =
    req.session.role === "admin" ||
    req.session.role === "founder" ||
    req.session.role === "executive";
  const isRider = existing.riderId === req.session.userId;

  // Look up driver record for this user
  const [driverRecord] = await db
    .select()
    .from(driversTable)
    .where(eq(driversTable.userId, req.session.userId!));

  const isAssignedDriver  = !!driverRecord && existing.driverId === driverRecord.id;
  const isAcceptingDriver = !!driverRecord && existing.driverId === null && existing.status === "requested";

  if (!isAdmin && !isRider && !isAssignedDriver && !isAcceptingDriver) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  if (!isAdmin) {
    if (isRider && !isAssignedDriver) {
      // Rider may only cancel a ride that hasn't started yet
      const ok =
        parsed.data.status === "cancelled" &&
        (existing.status === "requested" || existing.status === "accepted") &&
        parsed.data.driverId === undefined;
      if (!ok) {
        res.status(403).json({ error: "Riders may only cancel a ride that has not yet started" });
        return;
      }
    } else if (isAcceptingDriver && !isAssignedDriver) {
      // A driver accepting an open ride must supply status=accepted + their own driverId
      const ok =
        parsed.data.status === "accepted" &&
        parsed.data.driverId === driverRecord!.id &&
        existing.status === "requested";
      if (!ok) {
        res.status(403).json({ error: "Drivers may only accept rides that are still open" });
        return;
      }
    } else if (isAssignedDriver) {
      // Assigned driver may only advance the trip status
      const allowed = new Set(["in_progress", "completed"]);
      const ok =
        parsed.data.driverId === undefined &&
        parsed.data.status !== undefined &&
        allowed.has(parsed.data.status);
      if (!ok) {
        res.status(403).json({ error: "Assigned drivers may only advance the trip status" });
        return;
      }
    }
  }

  const [ride] = await db
    .update(ridesTable)
    .set(parsed.data)
    .where(eq(ridesTable.id, params.data.id))
    .returning();

  res.json(UpdateRideResponse.parse(ride));
});

export default router;
