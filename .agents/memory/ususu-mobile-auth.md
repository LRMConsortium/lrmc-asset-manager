---
name: Ususu mobile auth — bearer token pattern
description: How the Ususu Expo app authenticates against the LRMC API without cookie support.
---

**Rule:** POST /api/auth/mobile-login and POST /api/auth/mobile-register return { user, token, driver }. Token is 64-char hex, stored as "ususu_token" in AsyncStorage. _layout.tsx calls setAuthTokenGetter(() => AsyncStorage.getItem("ususu_token")) so all api-client-react hooks attach Authorization: Bearer <token>.

**Why:** React Native fetch has no cookie jar — express-session cookies are not persisted between requests.

**How to apply:** requireAuth (middlewares/auth.ts) already checks Bearer tokens via authTokensTable (purpose="mobile_session", 30-day TTL). Do NOT add requireApprovedMembership to mobility routes. mobile-register auto-verifies email to avoid blocking rideshare users.
