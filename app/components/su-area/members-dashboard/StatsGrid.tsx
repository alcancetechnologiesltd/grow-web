import React from "react";
import StatCard from "./StatCard";
import type { LucideIcon } from "lucide-react";

interface Stat {
  title: string;
  value: string | number;
  icon?: any;
  color?: string;
  bgColor?: string;
}

interface StatsGridProps {
  stats?: Stat[];
}

export function StatsGrid({ stats }: StatsGridProps) {
  const items = stats ?? [
    { title: "Courses", value: 12 },
    { title: "Hours", value: "147h" },
    { title: "Certificates", value: 3 },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {items.map((s, i) => (
        <StatCard key={i} label={s.title} value={s.value} />
      ))}
    </div>
  );
}

export default StatsGrid;
