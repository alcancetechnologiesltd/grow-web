import React from "react";
import { BarChart2, Activity } from "lucide-react";

function SmallLine({ points = [50, 80, 40, 120, 95] }: { points?: number[] }) {
  const max = Math.max(...points, 1);
  return (
    <div className="w-full h-24">
      <svg viewBox="0 0 100 24" className="w-full h-full">
        <polyline
          fill="none"
          stroke="#0d9488"
          strokeWidth={2}
          points={points
            .map(
              (p, i) =>
                `${(i / (points.length - 1)) * 100},${24 - (p / max) * 24}`
            )
            .join(" ")}
        />
      </svg>
    </div>
  );
}

export default function SuAnalyticsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <BarChart2 className="h-6 w-6 text-gray-700" />
        <h1 className="text-xl font-bold">Analytics</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <h4 className="font-semibold">Top metrics</h4>
          <div className="mt-3 text-sm text-gray-600">DAU, MAU, engagement</div>
          <SmallLine />
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <h4 className="font-semibold">Revenue</h4>
          <div className="mt-3 text-sm text-gray-600">Last 30 days</div>
          <div className="mt-4 text-2xl font-bold">₦18,400</div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <h4 className="font-semibold">Course Completion</h4>
          <div className="mt-3 text-sm text-gray-600">
            Completion rate per course
          </div>
          <div className="mt-4">
            <Activity className="h-6 w-6 text-[#0d9488]" />
          </div>
        </div>
      </div>
    </div>
  );
}
