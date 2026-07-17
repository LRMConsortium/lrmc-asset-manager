import { useEffect, useState } from "react";
import { apiClient } from "../../../shared/utils/apiClient";
import RBACModuleGuard from "../../../rbac/RBACModuleGuard";
import Card from "../../../shared/components/Card";
import Table from "../../../shared/components/Table";
import Button from "../../../shared/components/Button";
import Input from "../../../shared/components/Input";

export default function AnalyticsHome() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");

  // Load analytics
  const loadAnalytics = async () => {
    try {
      setLoading(true);
      const data = await apiClient("backoffice/analytics");
      setAnalytics(data || {});
    } catch (err) {
      console.error("Failed to load analytics:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
  }, []);

  if (loading) {
    return <p>Loading analytics...</p>;
  }

  if (!analytics) {
    return <p>No analytics available.</p>;
  }

  const {
    marketplaceStats = [],
    productStats = [],
    financeStats = [],
    supportStats = [],
    complianceStats = [],
    staffStats = []
  } = analytics;

  const filteredMarketplace = marketplaceStats.filter((m) =>
    m.title.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <RBACModuleGuard allow="view_analytics">
    <div>
      <h1>Analytics & Insights</h1>
      <p>Platform-wide dashboards, KPIs, and performance metrics.</p>

      {/* Filter */}
      <Card>
        <Input
          label="Search Analytics"
          value={filter}
          onChange={setFilter}
          placeholder="Type a metric name..."
        />
      </Card>

      {/* Marketplace Analytics */}
      <h2>Marketplace Analytics</h2>
      <Card>
        <Table
          columns={[
            { key: "title", label: "Metric" },
            { key: "value", label: "Value" },
            { key: "trend", label: "Trend" }
          ]}
          data={filteredMarketplace.map((m) => ({
            title: m.title,
            value: m.value,
            trend: m.trend
          }))}
        />
      </Card>

      {/* Product Analytics */}
      <h2>Product Analytics</h2>
      <Card>
        <Table
          columns={[
            { key: "product", label: "Product" },
            { key: "views", label: "Views" },
            { key: "purchases", label: "Purchases" },
            { key: "conversion", label: "Conversion %" }
          ]}
          data={productStats.map((p) => ({
            product: p.product,
            views: p.views,
            purchases: p.purchases,
            conversion: p.conversion
          }))}
        />
      </Card>

      {/* Finance Analytics */}
      <h2>Finance Analytics</h2>
      <Card>
        <Table
          columns={[
            { key: "metric", label: "Metric" },
            { key: "amount", label: "Amount" },
            { key: "currency", label: "Currency" }
          ]}
          data={financeStats.map((f) => ({
            metric: f.metric,
            amount: f.amount,
            currency: f.currency
          }))}
        />
      </Card>

      {/* Support Analytics */}
      <h2>Support Analytics</h2>
      <Card>
        <Table
          columns={[
            { key: "category", label: "Category" },
            { key: "count", label: "Tickets" },
            { key: "resolutionRate", label: "Resolution %" }
          ]}
          data={supportStats.map((s) => ({
            category: s.category,
            count: s.count,
            resolutionRate: s.resolutionRate
          }))}
        />
      </Card>

      {/* Compliance Analytics */}
      <h2>Compliance Analytics</h2>
      <Card>
        <Table
          columns={[
            { key: "category", label: "Category" },
            { key: "violations", label: "Violations" },
            { key: "resolved", label: "Resolved" }
          ]}
          data={complianceStats.map((c) => ({
            category: c.category,
            violations: c.violations,
            resolved: c.resolved
          }))}
        />
      </Card>

      {/* Staff Analytics */}
      <h2>Staff Analytics</h2>
      <Card>
        <Table
          columns={[
            { key: "staff", label: "Staff" },
            { key: "tasksCompleted", label: "Tasks Completed" },
            { key: "casesHandled", label: "Cases Handled" },
            { key: "performance", label: "Performance Score" }
          ]}
          data={staffStats.map((s) => ({
            staff: s.staff,
            tasksCompleted: s.tasksCompleted,
            casesHandled: s.casesHandled,
            performance: s.performance
          }))}
        />
      </Card>
    </div>
    </RBACModuleGuard>
  );
}
