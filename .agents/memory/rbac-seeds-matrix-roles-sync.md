---
name: permissionSeeds matrix/roles sync
description: Every key in the matrix block must also be in the roles array or ingestRBACSeeds crashes.
---

## Rule
Every role name that appears as a key in `permissionSeeds.json`'s `matrix` block must also be present in the `roles` array at the top of the same file.

## Why
`ingestRBACSeeds` inserts the `roles` array rows first, then iterates `matrix` keys. For each key it does a DB lookup (`findFirst where name = roleName`). If the key is not in `roles`, the row was never inserted, the query returns `undefined`, and `role!.id` crashes with `TypeError: Cannot read properties of undefined (reading 'id')`.

This surfaced when "executive" was removed from the `roles` array but its `matrix` entry was left behind.

## How to apply
After any RBAC role rename/removal: delete the corresponding `matrix` block in permissionSeeds.json at the same time as removing it from the `roles` array. The two lists must always be in sync.
