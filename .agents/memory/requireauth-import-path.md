---
name: requireAuth import path in api-server
description: The correct import path for requireAuth from backoffice routes and rbac middleware files.
---

## Rule

From any file under `artifacts/api-server/src/routes/backoffice/`, import `requireAuth` as:

```ts
import { requireAuth } from "../../middlewares/auth";
```

From any file under `artifacts/api-server/src/rbac/`, import as:

```ts
import { requireAuth } from "../middlewares/auth";
```

**Why:** The middleware lives at `src/middlewares/auth.ts`. Copilot repeatedly emits `../../middleware/requireAuth` (wrong directory name: `middleware` vs `middlewares`, and wrong filename). This breaks the esbuild compile and takes down the API server.

**How to apply:** Silently correct any Copilot-emitted `middleware/requireAuth` import before writing the file.
