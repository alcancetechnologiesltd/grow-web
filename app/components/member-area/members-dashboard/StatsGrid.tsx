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
      className={
        stats.length === 3
          ? // Three stats: one compact row on phones too.
            "grid grid-cols-3 gap-2 sm:gap-6"
          : "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4"
      }
    >
      {stats.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </div>
  );
}
