import React from "react";
import type { LucideIcon } from "lucide-react";

interface Props {
  label: string;
  value: string | number;
  icon?: React.ComponentType<any> | LucideIcon;
  color?: string;
  bgColor?: string;
}

export function StatCard({ label, value, icon: Icon, color, bgColor }: Props) {
  return (
    <div className="bg-white rounded-lg shadow p-4 flex items-center gap-4">
      {Icon && (
        <div className={`p-3 rounded-lg ${bgColor ?? "bg-gray-100"}`}>
          <Icon className={`h-6 w-6 ${color ?? "text-gray-700"}`} />
        </div>
      )}
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value}</p>
      </div>
    </div>
  );
}

export default StatCard;
