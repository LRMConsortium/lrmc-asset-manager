/**
 * Sovereign Analytics Engine — high-level platform intelligence.
 * Reads from existing DB tables; no dedicated analytics table required.
 */
import { db } from "@workspace/db";
import { sql } from "drizzle-orm";

export async function getAnalyticsOverview() {
  const [row] = await db.execute(sql`
    SELECT
      (SELECT COUNT(*) FROM users)                                                   AS total_members,
      (SELECT COUNT(*) FROM users WHERE created_at >= NOW() - INTERVAL '30 days')   AS new_members_30d,
      (
        SELECT SUM(cnt) FROM (
          SELECT COUNT(*) AS cnt FROM proof_of_stay
          UNION ALL SELECT COUNT(*) FROM host_confirmation
          UNION ALL SELECT COUNT(*) FROM rental_agreement
          UNION ALL SELECT COUNT(*) FROM tenant_intake
          UNION ALL SELECT COUNT(*) FROM identity_confirmation
        ) t
      )                                                                              AS total_documents,
      (SELECT COALESCE(SUM(amount_cents), 0) FROM treasury_transactions
       WHERE type IN ('deposit'))                                                    AS treasury_inflow_cents,
      (SELECT COALESCE(SUM(amount_cents), 0) FROM treasury_transactions
       WHERE type IN ('withdrawal', 'payout', 'settlement', 'fee_revenue'))         AS treasury_outflow_cents,
      (SELECT COUNT(*) FROM risk_events WHERE status = 'open')                      AS open_risk_events,
      (SELECT COUNT(*) FROM founder_compliance_cases WHERE status = 'open')        AS open_compliance_cases,
      (SELECT COUNT(*) FROM founder_youth_programs WHERE status = 'active')        AS active_youth_programs,
      (SELECT COUNT(*) FROM founder_marketplace_policies WHERE status = 'active')  AS active_mkt_policies,
      (SELECT COUNT(*) FROM founder_regions WHERE status = 'active')               AS active_regions
  `);
  return row;
}

export async function getAnalyticsTrends() {
  const trends = await db.execute(sql`
    WITH months AS (
      SELECT generate_series(
        date_trunc('month', NOW() - INTERVAL '11 months'),
        date_trunc('month', NOW()),
        INTERVAL '1 month'
      ) AS month
    )
    SELECT
      to_char(m.month, 'YYYY-MM')                                                  AS period,
      COUNT(DISTINCT u.id)                                                          AS new_members,
      COALESCE(SUM(CASE WHEN tt.type = 'deposit'    THEN tt.amount_cents ELSE 0 END), 0) AS treasury_inflow_cents,
      COALESCE(SUM(CASE WHEN tt.type IN ('withdrawal','payout','settlement')
                         THEN tt.amount_cents ELSE 0 END), 0)                      AS treasury_outflow_cents,
      COUNT(DISTINCT re.id)                                                         AS risk_events,
      COUNT(DISTINCT ps.id)                                                         AS documents
    FROM months m
    LEFT JOIN users u
      ON date_trunc('month', u.created_at) = m.month
    LEFT JOIN treasury_transactions tt
      ON date_trunc('month', tt.created_at) = m.month
    LEFT JOIN risk_events re
      ON date_trunc('month', re.created_at) = m.month
    LEFT JOIN proof_of_stay ps
      ON date_trunc('month', ps.created_at) = m.month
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
    LEFT JOIN founder_youth_programs     yp ON yp.region    = r.name
    LEFT JOIN founder_property_registry  pr ON pr.region    = r.name
    LEFT JOIN founder_marketplace_policies mp ON mp.region  = r.name
    LEFT JOIN founder_compliance_cases   cc ON cc.id IS NOT NULL AND FALSE
    LEFT JOIN founder_expansion_plans    ep ON ep.region    = r.name
    GROUP BY r.name, r.status
    ORDER BY r.name
  `);
  return regions;
}

export async function getAnalyticsAlerts() {
  const alerts = await db.execute(sql`
    SELECT 'risk_spike' AS type,
           CONCAT('Open risk events: ', COUNT(*)) AS message,
           'high' AS severity
    FROM risk_events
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
