interface StatGridProps {
  children: React.ReactNode;
  cols?: 2 | 3 | 4;
}

const colClass: Record<number, string> = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

export default function StatGrid({ children, cols = 3 }: StatGridProps) {
  return (
    <div className={`grid ${colClass[cols]} gap-4`}>{children}</div>
  );
}
