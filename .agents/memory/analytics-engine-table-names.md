---
name: Analytics Engine Table Name Mappings
description: Correct DB table names to use in analyticsEngine.ts raw SQL queries
---

The analytics engine originally referenced tables that don't exist. Correct mappings:

| Wrong name (original) | Correct table name |
|---|---|
| `documents` | Use UNION of `proof_of_stay`, `host_confirmation`, `rental_agreement`, `tenant_intake`, `identity_confirmation` |
| `treasury_ledger` | `treasury_transactions` (columns: `type`, `amount_cents`, `created_at`) |
| `treasury_risk_events` | `risk_events` |

Deposit/inflow: `type IN ('deposit')`
Outflow: `type IN ('withdrawal', 'payout', 'settlement', 'fee_revenue')`

All founder_ prefixed tables (`founder_compliance_cases`, `founder_expansion_plans`, etc.) exist as-is.

**Why:** The analytics engine was written before the DB schema was finalized; it assumed generic names that the actual Drizzle schema never used.

**How to apply:** Any raw SQL in founderRoutes.ts or analyticsEngine.ts that touches treasury or document tables must use the corrected names above.
