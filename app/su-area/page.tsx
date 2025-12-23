"use client";

import React from "react";
import Link from "next/link";
import { BarChart2, Users, BookOpen, Activity } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

type Metric = {
  label: string;
  value: string | number;
  icon?: React.ComponentType<any>;
};

function formatNGN(amount: number) {
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(amount);
  } catch (e) {
    return `₦${amount}`;
  }
}

function MetricCard({ metric, href }: { metric: Metric; href?: string }) {
  const Icon = metric.icon;
  const content = (
    <div className="bg-white rounded-lg shadow p-4 flex items-center gap-4 transition transform hover:shadow-md hover:-translate-y-0.5">
      {Icon && (
        <div className="p-3 bg-gray-100 rounded-lg">
          <Icon className="h-6 w-6 text-gray-700" />
        </div>
      )}
      <div>
        <p className="text-sm text-gray-500">{metric.label}</p>
        <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
      </div>
    </div>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="block focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#065f46]"
        aria-label={`${metric.label} — open`}
      >
        {content}
      </Link>
    );
  }

  return content;
}

function LineChart({
  points = [10, 30, 20, 40, 35, 60, 55],
}: {
  points?: number[];
}) {
  // simple sparkline-style line chart (SVG)
  const max = Math.max(...points, 1);
  const w = 600;
  const h = 120;
  const step = w / (points.length - 1 || 1);
  const path = points
    .map((p, i) => {
      const x = i * step;
      const y = h - (p / max) * h;
      return `${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(" ");

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-32">
      <path
        d={path}
        fill="none"
        stroke="var(--accent)"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BarChart({ data = [30, 50, 20, 60] }: { data?: number[] }) {
  const max = Math.max(...data, 1);
  return (
    <div className="flex items-end gap-2 h-28">
      {data.map((v, i) => (
        <div key={i} className="flex-1">
          <div className="h-full flex items-end">
            <div
              className="mx-auto rounded-t"
              style={{
                height: `${(v / max) * 100}%`,
                backgroundColor: "var(--accent)",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function RecentActivities({
  items,
}: {
  items: { id: string; text: string; time: string }[];
}) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h4 className="font-semibold text-gray-900 mb-3">Recent Activities</h4>
      <ul className="space-y-2 text-sm text-gray-700">
        {items.map((it) => (
          <li key={it.id} className="flex justify-between">
            <span>{it.text}</span>
            <span className="text-xs text-gray-400">{it.time}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SuDashboard() {
  const auth = useAuth();
  const adminName =
    auth.user?.firstName || auth.user?.name?.split(" ")[0] || "Superadmin";

  const metrics: Metric[] = [
    { label: "Total Users", value: 12438, icon: Users },
    { label: "Active Courses", value: 842, icon: BookOpen },
    { label: "DAU (7d avg)", value: "5,213", icon: Activity },
    { label: "Revenue (30d)", value: formatNGN(18400), icon: BarChart2 },
  ];

  const activities = [
    { id: "a1", text: "New instructor approved: Mike Chen", time: "2h" },
    { id: "a2", text: "Course published: Advanced TypeScript", time: "4h" },
    { id: "a3", text: "User reported an issue (auth)", time: "6h" },
  ];

  // map labels to target pages
  const hrefFor = (label: string) => {
    if (label.includes("User")) return "/su-area/users";
    if (label.includes("Course")) return "/su-area/courses";
    return "/su-area/analytics";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Platform Overview</h1>
        <p className="text-gray-600">
          Welcome back, {adminName}. Monitor platform activity and health.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {metrics.map((m, i) => (
          <MetricCard key={i} metric={m} href={hrefFor(String(m.label))} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="col-span-2 bg-white rounded-lg shadow p-4">
          <h4 className="font-semibold text-gray-900 mb-3">
            Daily Active Users
          </h4>
          <Link href="/su-area/analytics" className="block">
            <LineChart points={[120, 200, 180, 240, 220, 300, 280]} />
          </Link>
          <div className="mt-4">
            <h5 className="text-sm text-gray-500">Last 7 days</h5>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <h4 className="font-semibold text-gray-900 mb-3">
            Course Engagement
          </h4>
          <Link href="/su-area/courses" className="block">
            <BarChart data={[40, 60, 20, 80, 50]} />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="col-span-2">
          <RecentActivities items={activities} />
        </div>
        <div>
          <div className="bg-white rounded-lg shadow p-4">
            <h4 className="font-semibold text-gray-900 mb-3">Quick Actions</h4>
            <div className="flex flex-col gap-2">
              <Link
                href="/su-area/announcements/new"
                className="px-3 py-2 bg-[#0d9488] text-white rounded text-center block focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#065f46]"
              >
                Create Announcement
              </Link>
              <Link
                href="/su-area/users"
                className="px-3 py-2 border rounded text-center block focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#065f46]"
              >
                Manage Users
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
