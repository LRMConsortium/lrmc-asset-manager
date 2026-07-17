import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

interface RevenueChartProps {
  totalCents: number;
  last30DaysCents: number;
  outstandingCents: number;
}

function centsToGMD(cents: number) {
  return (cents / 100).toLocaleString("en-GM", {
    style: "currency",
    currency: "GMD",
    maximumFractionDigits: 0,
  });
}

export default function RevenueChart({
  totalCents,
  last30DaysCents,
  outstandingCents,
}: RevenueChartProps) {
  const data = [
    { label: "Total Revenue", value: totalCents / 100 },
    { label: "Last 30 Days", value: last30DaysCents / 100 },
    { label: "Outstanding", value: outstandingCents / 100 },
  ];

  return (
    <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
      <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-4">
        Revenue Overview
      </p>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} margin={{ top: 4, right: 8, left: 8, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis
            dataKey="label"
            tick={{ fill: "#9ca3af", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#9ca3af", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v) => `D${(v as number).toLocaleString()}`}
          />
          <Tooltip
            contentStyle={{ background: "#1f2937", border: "none", borderRadius: 8 }}
            labelStyle={{ color: "#f9fafb", fontWeight: 600 }}
            formatter={(value: number) => [centsToGMD(value * 100), ""]}
          />
          <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
