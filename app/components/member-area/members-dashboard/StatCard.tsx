import { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  color: string;
  bgColor: string;
}

export function StatCard({
  title,
  value,
  icon: Icon,
  color,
  bgColor,
}: StatCardProps) {
  return (
    // Compact on phones (three in a row): number above label, no icon.
    <div className="bg-white rounded-lg shadow-sm p-3 sm:p-6">
      <div className="flex items-center justify-between">
        <div className="flex min-w-0 flex-col-reverse sm:flex-col">
          <p className="text-xs font-medium leading-tight text-gray-600 sm:text-sm">
            {title}
          </p>
          <p className="text-xl font-bold text-gray-900 sm:mt-1 sm:text-2xl">
            {value}
          </p>
        </div>
        <div className={`hidden p-3 rounded-lg sm:block ${bgColor}`}>
          <Icon className={`h-6 w-6 ${color}`} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
