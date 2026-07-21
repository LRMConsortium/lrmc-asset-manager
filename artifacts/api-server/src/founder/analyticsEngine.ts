/**
 * Sovereign Analytics Engine — high-level platform intelligence.
 * Reads from existing DB tables; no dedicated analytics table required.
 */
import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

export async function getAnalyticsOverview() {
  // Pull key counts from each domain in a single round-trip
  const [row] = await db.execute(sql`
    SELECT
      (SELECT COUNT(*) FROM users)                                             AS total_members,
      (SELECT COUNT(*) FROM users WHERE created_at >= NOW() - INTERVAL '30 days') AS new_members_30d,
      (SELECT COUNT(*) FROM documents)                                         AS total_documents,
      (SELECT COALESCE(SUM(amount), 0) FROM treasury_ledger WHERE type = 'credit')  AS treasury_inflow,
      (SELECT COALESCE(SUM(amount), 0) FROM treasury_ledger WHERE type = 'debit')   AS treasury_outflow,
      (SELECT COUNT(*) FROM treasury_risk_events WHERE status = 'open')        AS open_risk_events,
      (SELECT COUNT(*) FROM founder_compliance_cases WHERE status = 'open')    AS open_compliance_cases,
      (SELECT COUNT(*) FROM founder_youth_programs WHERE status = 'active')    AS active_youth_programs,
      (SELECT COUNT(*) FROM founder_marketplace_policies WHERE status = 'active') AS active_mkt_policies,
      (SELECT COUNT(*) FROM founder_regions WHERE status = 'active')           AS active_regions
  `);
  return row;
}

export async function getAnalyticsTrends() {
  // Monthly buckets for the last 12 months across key signals
  const trends = await db.execute(sql`
    WITH months AS (
      SELECT generate_series(
        date_trunc('month', NOW() - INTERVAL '11 months'),
        date_trunc('month', NOW()),
        INTERVAL '1 month'
      ) AS month
    )
    SELECT
      to_char(m.month, 'YYYY-MM')                                        AS period,
      COUNT(DISTINCT u.id)                                                AS new_members,
      COALESCE(SUM(CASE WHEN tl.type = 'credit' THEN tl.amount ELSE 0 END), 0) AS treasury_inflow,
      COALESCE(SUM(CASE WHEN tl.type = 'debit'  THEN tl.amount ELSE 0 END), 0) AS treasury_outflow,
      COUNT(DISTINCT tre.id)                                              AS risk_events,
      COUNT(DISTINCT d.id)                                                AS documents
    FROM months m
    LEFT JOIN users u        ON date_trunc('month', u.created_at) = m.month
    LEFT JOIN treasury_ledger tl ON date_trunc('month', tl.created_at) = m.month
    LEFT JOIN treasury_risk_events tre ON date_trunc('month', tre.created_at) = m.month
    LEFT JOIN documents d    ON date_trunc('month', d.created_at) = m.month
    GROUP BY m.month
    ORDER BY m.month
  `);
  return trends;
}

export async function getRegionMetrics() {
  const regions = await db.execute(sql`
    SELECT
      r.name                                                                 AS region,
      r.status,
      COUNT(DISTINCT yp.id)                                                  AS youth_programs,
      COUNT(DISTINCT pr.id)                                                  AS property_rules,
      COUNT(DISTINCT mp.id)                                                  AS marketplace_policies,
      COUNT(DISTINCT cc.id)                                                  AS compliance_cases,
      COUNT(DISTINCT ep.id)                                                  AS expansion_plans
    FROM founder_regions r
    LEFT JOIN founder_youth_programs  yp ON yp.region     = r.name
    LEFT JOIN founder_property_registry pr ON pr.region   = r.name
    LEFT JOIN founder_marketplace_policies mp ON mp.region = r.name
    LEFT JOIN founder_compliance_cases cc ON FALSE   -- compliance not region-keyed yet
    LEFT JOIN founder_expansion_plans  ep ON ep.region    = r.name
    GROUP BY r.name, r.status
    ORDER BY r.name
  `);
  return regions;
}

export async function getAnalyticsAlerts() {
  // Simple threshold-based alerts — no ML, pure SQL signals
  const alerts = await db.execute(sql`
    SELECT 'risk_spike' AS type,
           CONCAT('Open risk events: ', COUNT(*)) AS message,
           'high' AS severity
    FROM treasury_risk_events
    WHERE status = 'open'
    HAVING COUNT(*) >= 3

    UNION ALL

    SELECT 'compliance_load' AS type,
           CONCAT('Open compliance cases: ', COUNT(*)) AS message,
           'medium' AS severity
    FROM founder_compliance_cases
    WHERE status = 'open'
    HAVING COUNT(*) >= 5

    UNION ALL

    SELECT 'stalled_expansion' AS type,
           CONCAT('Expansion plans in explore > 60 days: ', COUNT(*)) AS message,
           'low' AS severity
    FROM founder_expansion_plans
    WHERE phase = 'explore' AND created_at < NOW() - INTERVAL '60 days'
    HAVING COUNT(*) >= 1
  `);
  return alerts;
}
