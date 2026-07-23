---
name: Ususu ride PATCH permissions
description: Who can do what when PATCHing /api/rides/:id.
---

**Rule:** Four actors govern PATCH /rides/:id:
1. Admin (founder/admin/executive) — unrestricted.
2. Rider (userId === ride.riderId) — cancel only while status is requested or accepted.
3. Accepting driver (driversTable record + ride.driverId is null + status=requested) — must supply status=accepted AND driverId=own driver id only.
4. Assigned driver (driversTable record + ride.driverId === driverRecord.id) — advance status to in_progress or completed only.

**Why:** Original route only allowed riders to cancel and admins to do everything, so drivers couldn't accept/start/complete trips.

**How to apply:** Permission check requires a driversTable lookup by session.userId. All four conditions checked before validating the payload shape per actor.
