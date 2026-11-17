import { StatCard } from "./StatCard";

interface Stat {
  title: string;
  value: string;
  icon: any;
  color: string;
  bgColor: string;
}

interface StatsGridProps {
  stats: Stat[];
}

export function StatsGrid({ stats }: StatsGridProps) {
  return (
    <div
      className={`grid grid-cols-1 gap-6 ${
        stats.length === 3
          ? "sm:grid-cols-3"
          : "md:grid-cols-2 lg:grid-cols-4"
      }`}
    >
      {stats.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </div>
  );
}
