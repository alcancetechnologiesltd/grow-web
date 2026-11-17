export const dynamic = "force-dynamic";

import Link from "next/link";
import { BookOpen, CheckCircle2, PlayCircle, Trophy } from "lucide-react";
import { verifyAuth } from "@/lib/api-auth";
import { backendHeaders } from "@/lib/backend";
import { lmsCourseUrl } from "@/lib/lms";

type Enrolment = {
  id: string;
  title: string;
  /** 0–100, already clamped. */
  progress: number;
  /** Enrolment (purchase) date. */
  boughtAt: string | null;
};

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const clamp = (n: number) => Math.min(100, Math.max(0, n));

async function fetchEnrolments(
  token?: string | null
): Promise<{ items: Enrolment[]; total: number; ok: boolean }> {
  if (!token) return { items: [], total: 0, ok: false };

  try {
    const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";

    const proxiedUrl = `${API_BASE}/api/v1/enrolments/my-enrolments`;

    const headers = await backendHeaders();
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(proxiedUrl, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) return { items: [], total: 0, ok: false };

    const data = await res.json().catch(() => null);
    let items: any[] = [];
    if (Array.isArray(data)) items = data;
    else if (data && Array.isArray(data.data)) items = data.data;
    else if (data && Array.isArray(data.enrolments)) items = data.enrolments;
    else if (data && Array.isArray(data.items)) items = data.items;

    const normalized: Enrolment[] = items.map((e: any) => {
      const c = e.course || e;
      const courseProgress = c.courseProgress || e.courseProgress || null;
      const progress =
        e.progress ?? c.progress ?? courseProgress?.progress ?? 0;

      return {
        id:
          (e.course && (e.course.id ?? e.course._id ?? e.course.slug)) ??
          c.id ??
          c._id ??
          e.courseId ??
          e.course_id ??
          e.id ??
          e._id ??
          "",
        title: c.title || c.name || "Untitled",
        progress: clamp(Math.round(Number(progress) || 0)),
        boughtAt: e.enrolledAt || c.enrolledAt || c.enrolledDate || null,
      };
    });

    // prefer API-provided totals when available
    const totalFromApi =
      (data && (data.total ?? data.count)) ||
      (data && data.meta && data.meta.total) ||
      (data && data.pagination && data.pagination.total) ||
      normalized.length;

    return {
      items: normalized,
      total: Number(totalFromApi || normalized.length),
      ok: true,
    };
  } catch {
    return { items: [], total: 0, ok: false };
  }
}

/**
 * Server component: the learner's real progress on the courses they own.
 * Only shows numbers the API actually has (course progress and purchase
 * dates); no estimated hours, streaks or invented achievements.
 */
export default async function ProgressPage() {
  const { user, token } = await verifyAuth();

  if (!token || !user) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Learning Progress
          </h1>
          <p className="text-gray-600">Sign in to view your progress.</p>
        </div>
      </div>
    );
  }

  const { items: enrolments, total, ok } = await fetchEnrolments(token);

  if (!ok) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Learning Progress
          </h1>
        </div>
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
        >
          <p>We couldn&apos;t load your progress right now.</p>
          <Link
            href="/member-area/progress"
            prefetch={false}
            className="mt-3 inline-block rounded bg-[#D84315] px-4 py-2 font-medium text-white hover:bg-[#BF360C]"
          >
            Try again
          </Link>
        </div>
      </div>
    );
  }

  const totalCourses = Math.max(total, enrolments.length);
  const completed = enrolments.filter((e) => e.progress >= 100);
  const inProgress = enrolments.filter(
    (e) => e.progress > 0 && e.progress < 100,
  ).length;

  // Courses bought per month (last 6 months with purchases).
  const monthsMap = new Map<string, { key: number; bought: number }>();
  enrolments.forEach((e) => {
    if (!e.boughtAt) return;
    const dt = new Date(e.boughtAt);
    if (Number.isNaN(dt.getTime())) return;
    const label = `${MONTH_NAMES[dt.getMonth()]} ${dt.getFullYear()}`;
    const prev = monthsMap.get(label) || {
      key: dt.getFullYear() * 12 + dt.getMonth(),
      bought: 0,
    };
    prev.bought += 1;
    monthsMap.set(label, prev);
  });
  const monthlyStats = Array.from(monthsMap.entries())
    .sort((a, b) => a[1].key - b[1].key)
    .slice(-6)
    .map(([month, v]) => ({ month, bought: v.bought }));

  const byProgress = [...enrolments].sort((a, b) => b.progress - a.progress);

  const statCards = [
    {
      label: "Courses owned",
      value: totalCourses,
      icon: BookOpen,
      tint: "bg-blue-100 text-blue-600",
    },
    {
      label: "In progress",
      value: inProgress,
      icon: PlayCircle,
      tint: "bg-orange-100 text-orange-600",
    },
    {
      label: "Completed",
      value: completed.length,
      icon: CheckCircle2,
      tint: "bg-green-100 text-green-600",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Learning Progress</h1>
        <p className="text-gray-600">How far you are in each course you own</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {statCards.map((s) => (
          <div key={s.label} className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-lg ${s.tint}`}>
                <s.icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">{s.label}</p>
                <p className="text-2xl font-bold text-gray-900">{s.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Progress by course
        </h2>
        {byProgress.length === 0 ? (
          <div className="text-sm text-gray-600">
            <p>You don&apos;t own any courses yet.</p>
            <Link
              href="/courses"
              className="mt-3 inline-block rounded bg-[#D84315] px-4 py-2 font-medium text-white hover:bg-[#BF360C]"
            >
              Browse courses
            </Link>
          </div>
        ) : (
          <ul className="space-y-4">
            {byProgress.map((e) => (
              <li key={e.id || e.title}>
                <div className="flex items-center justify-between gap-3 text-sm">
                  {e.id ? (
                    <a
                      href={lmsCourseUrl(e.id)}
                      className="font-medium text-gray-900 hover:text-[#D84315] hover:underline"
                    >
                      {e.title}
                    </a>
                  ) : (
                    <span className="font-medium text-gray-900">
                      {e.title}
                    </span>
                  )}
                  <span className="shrink-0 text-gray-600">{e.progress}%</span>
                </div>
                <div
                  className="mt-1 h-2 w-full overflow-hidden rounded-full bg-gray-200"
                  role="progressbar"
                  aria-label={`${e.title} progress`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={e.progress}
                >
                  <div
                    className="h-2 rounded-full bg-[#D84315]"
                    style={{ width: `${e.progress}%` }}
                  />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {monthlyStats.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">
            Courses bought by month
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">
                    Month
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-900">
                    Courses bought
                  </th>
                </tr>
              </thead>
              <tbody>
                {monthlyStats.map((stat) => (
                  <tr key={stat.month} className="border-b border-gray-100">
                    <td className="py-3 px-4 font-medium">{stat.month}</td>
                    <td className="py-3 px-4">{stat.bought}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Milestones</h2>
        <div
          className={`p-4 rounded-lg border-2 ${
            completed.length > 0
              ? "border-[#D84315] bg-orange-50"
              : "border-gray-200 bg-gray-50"
          }`}
        >
          <div className="flex items-start gap-3">
            <div
              className={`p-2 rounded-lg ${
                completed.length > 0 ? "bg-[#D84315]" : "bg-gray-300"
              }`}
            >
              <Trophy
                className={`h-5 w-5 ${
                  completed.length > 0 ? "text-white" : "text-gray-500"
                }`}
                aria-hidden="true"
              />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">
                First course completed
              </h3>
              <p className="text-sm text-gray-600">
                {completed.length > 0
                  ? `Done! You've completed ${completed.length} course${
                      completed.length === 1 ? "" : "s"
                    }.`
                  : "Finish every lesson in a course to reach this."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
