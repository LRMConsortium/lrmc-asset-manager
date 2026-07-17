interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: "up" | "down" | "neutral";
}

const trendStyles: Record<string, string> = {
  up: "text-emerald-400",
  down: "text-red-400",
  neutral: "text-gray-400",
};

export default function StatCard({ title, value, subtitle, trend }: StatCardProps) {
  return (
    <div className="bg-gray-800 rounded-xl p-5 flex flex-col gap-1 border border-gray-700">
      <p className="text-xs font-semibold uppercase tracking-widest text-gray-400">
        {title}
      </p>
      <p className="text-3xl font-bold text-white">{value}</p>
      {subtitle && (
        <p className={`text-sm ${trend ? trendStyles[trend] : "text-gray-400"}`}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
