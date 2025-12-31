export const dynamic = "force-dynamic";

import { Trophy, Target, TrendingUp, Award, Clock } from "lucide-react";
import { verifyAuth } from "@/lib/api-auth";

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

function timeAgo(iso?: string | null) {
  if (!iso) return "Unknown";
  try {
    const then = new Date(iso).getTime();
    const diff = Date.now() - then;
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"} ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
    const days = Math.floor(hours / 24);
    return `${days} day${days === 1 ? "" : "s"} ago`;
  } catch (e) {
    return "Unknown";
  }
}

async function fetchEnrolments(
  token?: string | null
): Promise<{ items: any[]; total: number }> {
  if (!token) return { items: [], total: 0 };

  try {
    const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
    const API_KEY = process.env.API_KEY;

    const proxiedUrl = `${API_BASE}/api/v1/enrolments/my-enrolments`;

    const headers: Record<string, string> = {};
    if (API_KEY) headers["X-API-Key"] = API_KEY;
    if (token) headers["Authorization"] = `Bearer ${token}`;

    const res = await fetch(proxiedUrl, {
      method: "GET",
      headers,
      cache: "no-store",
    });

    if (!res.ok) return { items: [], total: 0 };

    const data = await res.json().catch(() => null);
    let items: any[] = [];
    if (Array.isArray(data)) items = data;
    else if (data && Array.isArray(data.data)) items = data.data;
    else if (data && Array.isArray(data.enrolments)) items = data.enrolments;
    else if (data && Array.isArray(data.items)) items = data.items;

    const normalized = items.map((e: any) => {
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
        progress: Math.round(Number(progress) || 0),
        lastAccessed: e.enrolledAt || c.enrolledAt || c.enrolledDate || null,
        By: c.tutorName || c.instructor || c.author || "Unknown",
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
    };
  } catch (err) {
    return { items: [], total: 0 };
  }
}

/**
 * Server component: shows learning progress using server-side data.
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

  const { items: enrolments, total } = await fetchEnrolments(token);
  const totalCourses = total || enrolments.length;
  const hoursLearned = Math.round(
    enrolments.reduce((acc, e) => acc + ((e.progress ?? 0) / 100) * 10, 0)
  );
  const certificates = enrolments.filter(
    (e) => (e.progress ?? 0) >= 100
  ).length;

  const daysSinceLast = (() => {
    if (enrolments.length === 0) return Infinity;
    const days = enrolments
      .map((e) =>
        e.lastAccessed
          ? Math.floor(
              (Date.now() - new Date(e.lastAccessed).getTime()) / 86400000
            )
          : Infinity
      )
      .reduce((min, d) => Math.min(min, d), Infinity);
    return days;
  })();

  // Streak calculation removed — endpoint will be provided later
  const currentStreak = "N/A";

  // Weekly aggregation (Mon..Sun)
  const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const weeklyBuckets = weekdays.map((d) => ({ day: d, hours: 0 }));
  enrolments.forEach((e) => {
    if (!e.lastAccessed) return;
    const dt = new Date(e.lastAccessed);
    const jsDay = dt.getDay(); // 0 Sun..6 Sat
    // map to Mon..Sun index
    const idx = jsDay === 0 ? 6 : jsDay - 1;
    const estimatedHours = ((e.progress ?? 0) / 100) * 10;
    weeklyBuckets[idx].hours += estimatedHours;
  });

  // Monthly aggregation (last 6 months)
  const monthsMap = new Map<string, { courses: number; hours: number }>();
  enrolments.forEach((e) => {
    if (!e.lastAccessed) return;
    const dt = new Date(e.lastAccessed);
    const key = `${MONTH_NAMES[dt.getMonth()]} ${dt.getFullYear()}`;
    const prev = monthsMap.get(key) || { courses: 0, hours: 0 };
    prev.courses += 1;
    prev.hours += ((e.progress ?? 0) / 100) * 10;
    monthsMap.set(key, prev);
  });

  const monthlyStats = Array.from(monthsMap.entries())
    .slice(-6)
    .map(([month, v]) => ({
      month,
      courses: v.courses,
      hours: Math.round(v.hours),
    }));

  const achievements = [
    {
      title: "First Course Completed",
      description: "Completed your first course",
      icon: Trophy,
      earned: certificates > 0,
      date:
        enrolments.find((e) => (e.progress ?? 0) >= 100)?.lastAccessed ?? null,
    },
    {
      title: "Week Warrior",
      description: "7 days learning streak",
      icon: Target,
      earned: daysSinceLast <= 7,
      date: daysSinceLast <= 7 ? new Date().toISOString() : null,
    },
    {
      title: "Month Master",
      description: "30 days learning streak",
      icon: Award,
      earned: daysSinceLast <= 30,
      progress: Math.min(30, Math.max(0, 30 - daysSinceLast)),
    },
    {
      title: "Speed Learner",
      description: "Complete 5 courses in a month",
      icon: TrendingUp,
      earned: monthlyStats.some((m) => m.courses >= 5),
      progress: monthlyStats.find((m) => m.courses >= 1)?.courses ?? 0,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Learning Progress</h1>
        <p className="text-gray-600">
          Track your achievements and learning journey
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Trophy className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Courses</p>
              <p className="text-2xl font-bold text-gray-900">{totalCourses}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <Clock className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Hours Learned</p>
              <p className="text-2xl font-bold text-gray-900">{hoursLearned}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Award className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Certificates</p>
              <p className="text-2xl font-bold text-gray-900">{certificates}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Target className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">
                Current Streak
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {currentStreak}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Weekly Learning Hours
        </h2>
        <div className="flex items-end gap-2 h-32">
          {weeklyBuckets.map((day, index) => (
            <div
              key={index}
              className="flex-1 flex flex-col items-center gap-2"
            >
              <div
                className="w-full bg-[#D84315] rounded-t transition-all duration-300 hover:bg-[#BF360C]"
                style={{ height: `${(day.hours / 4) * 100}%` }}
              ></div>
              <span className="text-xs text-gray-600">{day.day}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Total this week:{" "}
            <span className="font-semibold">
              {weeklyBuckets.reduce((s, d) => s + d.hours, 0).toFixed(1)} hours
            </span>
          </p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Monthly Progress
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-900">
                  Month
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">
                  Courses Completed
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">
                  Hours Learned
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">
                  Avg. Daily
                </th>
              </tr>
            </thead>
            <tbody>
              {monthlyStats.length === 0 && (
                <tr className="border-b border-gray-100">
                  <td className="py-3 px-4" colSpan={4}>
                    No monthly data
                  </td>
                </tr>
              )}
              {monthlyStats.map((stat, index) => (
                <tr key={index} className="border-b border-gray-100">
                  <td className="py-3 px-4 font-medium">{stat.month}</td>
                  <td className="py-3 px-4">{stat.courses}</td>
                  <td className="py-3 px-4">{stat.hours}h</td>
                  <td className="py-3 px-4">{(stat.hours / 30).toFixed(1)}h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Achievements</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((achievement, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border-2 transition-all ${
                achievement.earned
                  ? "border-[#D84315] bg-orange-50"
                  : "border-gray-200 bg-gray-50"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`p-2 rounded-lg ${
                    achievement.earned ? "bg-[#D84315]" : "bg-gray-300"
                  }`}
                >
                  <achievement.icon
                    className={`h-5 w-5 ${
                      achievement.earned ? "text-white" : "text-gray-500"
                    }`}
                  />
                </div>
                <div className="flex-1">
                  <h3
                    className={`font-semibold ${
                      achievement.earned ? "text-gray-900" : "text-gray-500"
                    }`}
                  >
                    {achievement.title}
                  </h3>
                  <p
                    className={`text-sm ${
                      achievement.earned ? "text-gray-600" : "text-gray-400"
                    }`}
                  >
                    {achievement.description}
                  </p>
                  {achievement.earned && achievement.date && (
                    <p className="text-xs text-[#D84315] mt-1">
                      Earned on{" "}
                      {new Date(achievement.date).toLocaleDateString()}
                    </p>
                  )}
                  {!achievement.earned &&
                    achievement.progress !== undefined && (
                      <div className="mt-2">
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Progress</span>
                          <span>{achievement.progress}/30</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-[#D84315] h-2 rounded-full transition-all duration-300"
                            style={{
                              width: `${(achievement.progress / 30) * 100}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
