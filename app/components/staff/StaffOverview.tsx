"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity as ActivityIcon,
  BookOpen,
  GraduationCap,
  Loader2,
  RefreshCw,
  ShoppingCart,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import {
  DayPoint,
  fetchOverview,
  formatNaira,
  Overview,
  timeAgo,
} from "../../../lib/admin-api";
import { formatUsd } from "../../../lib/purchases-api";
import { lmsCourseUrl } from "../../../lib/lms";

type Metric = keyof Pick<DayPoint, "signups" | "sales" | "lessonsCompleted">;

const METRIC_LABEL: Record<Metric, string> = {
  signups: "Sign-ups",
  sales: "Payments",
  lessonsCompleted: "Lessons completed",
};

/**
 * Live dashboard shared by the super admin, admin and tutor areas. Everything
 * comes from grow-be /admin/overview; tutors see only their own courses.
 */
export default function StaffOverview({
  area,
  title,
  days = 14,
}: {
  /** "/su-area", "/admin-area" or "/tutor-area" — used for links. */
  area: string;
  title: string;
  /** Length of the daily chart (7–90). */
  days?: number;
}) {
  const auth = useAuth();
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!auth?.token) return;
    setLoading(true);
    setError(null);
    try {
      setData(await fetchOverview(auth.token, days));
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [auth?.token, days]);

  useEffect(() => {
    load();
  }, [load]);

  const firstName =
    auth?.user?.firstName || auth?.user?.name?.split(" ")[0] || "there";
  const platform = data?.scope === "platform" ? data : null;
  const editorBase =
    area === "/su-area" ? "/su-area/courses" : "/admin-area/courses";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          <p className="text-gray-600">
            Welcome back, {firstName}. These numbers are live.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            aria-hidden
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded border border-red-100 bg-red-50 p-3 text-sm text-red-800">
          Couldn&apos;t load the dashboard: {error}
        </div>
      )}

      {!data && loading ? (
        <div className="flex items-center gap-2 text-gray-600">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Loading live
          data…
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {platform ? (
              <>
                <Tile
                  icon={Users}
                  label="Users"
                  value={platform.totals.users.toLocaleString()}
                  note={`${platform.totals.newUsers30d} new in 30 days`}
                  href={area === "/su-area" ? "/su-area/users" : undefined}
                />
                <Tile
                  icon={BookOpen}
                  label="Published courses"
                  value={String(platform.totals.publishedCourses)}
                  note={`${platform.totals.courses} in total`}
                  href={editorBase}
                />
                <Tile
                  icon={ActivityIcon}
                  label="Active learners (7 days)"
                  value={String(platform.totals.activeLearners7d)}
                  note={`${platform.totals.lessonsCompleted7d} lessons completed`}
                />
                <Tile
                  icon={Wallet}
                  label="Revenue (30 days)"
                  value={formatNaira(platform.totals.revenue30dNgn)}
                  note={`${formatNaira(platform.totals.revenueNgn)} all time · ${platform.totals.payments} payments`}
                />
              </>
            ) : (
              <>
                <Tile
                  icon={BookOpen}
                  label="Your courses"
                  value={String(data.totals.courses)}
                  note={`${data.totals.publishedCourses} published`}
                />
                <Tile
                  icon={Users}
                  label="Learners"
                  value={String(data.totals.enrolments)}
                />
                <Tile
                  icon={ActivityIcon}
                  label="Active learners (7 days)"
                  value={String(data.totals.activeLearners7d)}
                  note={`${data.totals.lessonsCompleted7d} lessons completed`}
                />
                <Tile
                  icon={GraduationCap}
                  label="Completions"
                  value={String(data.totals.completions)}
                />
              </>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="rounded-lg bg-white p-4 shadow lg:col-span-2">
              <DailyChart
                series={data.series}
                metrics={
                  platform
                    ? ["signups", "sales", "lessonsCompleted"]
                    : ["sales", "lessonsCompleted"]
                }
              />
            </div>
            <RecentActivity items={data.activity} />
          </div>

          <CourseTable
            courses={data.courses}
            showRevenue
            editorBase={editorBase}
            canEdit={area !== "/tutor-area"}
            emptyText={
              data.scope === "tutor"
                ? "No courses are linked to you yet. An admin can set you as the tutor in the course editor."
                : undefined
            }
          />
        </>
      ) : null}
    </div>
  );
}

function Tile({
  icon: Icon,
  label,
  value,
  note,
  href,
}: {
  icon: React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  label: string;
  value: string;
  note?: string;
  href?: string;
}) {
  const body = (
    <div className="h-full rounded-lg bg-white p-4 shadow transition hover:shadow-md">
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <Icon className="h-4 w-4 text-[#D84315]" aria-hidden />
        {label}
      </div>
      <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
      {note && <p className="mt-1 text-xs text-gray-500">{note}</p>}
    </div>
  );
  return href ? (
    <Link href={href} className="block">
      {body}
    </Link>
  ) : (
    body
  );
}

/** One measure at a time over the last days (single series, one axis). */
function DailyChart({
  series,
  metrics,
}: {
  series: DayPoint[];
  metrics: Metric[];
}) {
  const [metric, setMetric] = useState<Metric>(metrics[0]);
  const [hover, setHover] = useState<number | null>(null);
  const values = series.map((d) => d[metric]);
  const max = Math.max(...values, 1);
  const total = values.reduce((a, b) => a + b, 0);
  const label = (day: string) =>
    new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    });
  const shown = hover !== null ? series[hover] : null;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold text-gray-900">
          {METRIC_LABEL[metric]}, last {series.length} days
        </h2>
        <div
          className="flex gap-1 rounded bg-gray-100 p-1 text-xs"
          role="tablist"
        >
          {metrics.map((m) => (
            <button
              key={m}
              type="button"
              role="tab"
              aria-selected={m === metric}
              onClick={() => setMetric(m)}
              className={`rounded px-2 py-1 ${
                m === metric
                  ? "bg-white font-medium text-gray-900 shadow-sm"
                  : "text-gray-600"
              }`}
            >
              {METRIC_LABEL[m]}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-1 text-sm text-gray-600" aria-live="polite">
        {shown
          ? `${label(shown.day)}: ${shown[metric]}${
              metric === "sales" && shown.revenueNgn
                ? ` (${formatNaira(shown.revenueNgn)})`
                : ""
            }`
          : `${total} in total`}
      </p>
      <div
        className="mt-3 flex h-40 items-end gap-[2px] border-b border-gray-200"
        onMouseLeave={() => setHover(null)}
      >
        {series.map((d, i) => (
          <div
            key={d.day}
            className="flex h-full flex-1 cursor-default items-end"
            onMouseEnter={() => setHover(i)}
            onFocus={() => setHover(i)}
            tabIndex={0}
            aria-label={`${label(d.day)}: ${d[metric]} ${METRIC_LABEL[metric].toLowerCase()}`}
          >
            <div
              className="w-full rounded-t-[4px] transition-opacity"
              style={{
                height: `${(d[metric] / max) * 100}%`,
                minHeight: d[metric] > 0 ? 2 : 0,
                backgroundColor: "#D84315",
                opacity: hover === null || hover === i ? 1 : 0.45,
              }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-gray-500">
        <span>{series[0] && label(series[0].day)}</span>
        <span>{series.length > 0 && label(series[series.length - 1].day)}</span>
      </div>
    </div>
  );
}

const ACTIVITY_ICON = {
  signup: UserPlus,
  purchase: ShoppingCart,
  enrolment: BookOpen,
};

function RecentActivity({ items }: { items: Overview["activity"] }) {
  return (
    <div className="rounded-lg bg-white p-4 shadow">
      <h2 className="font-semibold text-gray-900">Recent activity</h2>
      {items.length === 0 ? (
        <p className="mt-3 text-sm text-gray-600">Nothing yet.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {items.map((it, i) => {
            const Icon = ACTIVITY_ICON[it.type];
            return (
              <li key={i} className="flex gap-2 text-sm">
                <Icon
                  className="mt-0.5 h-4 w-4 shrink-0 text-gray-500"
                  aria-hidden
                />
                <div className="min-w-0">
                  <p className="text-gray-800">{it.text}</p>
                  <p className="text-xs text-gray-500">{timeAgo(it.at)}</p>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function CourseTable({
  courses,
  showRevenue,
  editorBase,
  canEdit,
  emptyText = "No courses yet.",
}: {
  courses: Overview["courses"];
  showRevenue: boolean;
  editorBase: string;
  canEdit: boolean;
  emptyText?: string;
}) {
  return (
    <div className="rounded-lg bg-white p-4 shadow">
      <h2 className="font-semibold text-gray-900">Courses</h2>
      {courses.length === 0 ? (
        <p className="mt-3 text-sm text-gray-600">{emptyText}</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-gray-500">
              <tr>
                <th className="py-2 pr-4 font-medium">Course</th>
                <th className="py-2 pr-4 font-medium">Price</th>
                <th className="py-2 pr-4 text-right font-medium">Learners</th>
                <th className="py-2 pr-4 text-right font-medium">
                  Avg progress
                </th>
                <th className="py-2 pr-4 text-right font-medium">Completed</th>
                {showRevenue && (
                  <>
                    <th className="py-2 pr-4 text-right font-medium">Sales</th>
                    <th className="py-2 text-right font-medium">Revenue</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id} className="border-t">
                  <td className="py-2 pr-4">
                    {canEdit ? (
                      <Link
                        href={`${editorBase}/${c.id}`}
                        className="text-gray-900 hover:text-[#D84315]"
                      >
                        {c.title}
                      </Link>
                    ) : (
                      <a
                        href={lmsCourseUrl(c.id)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-900 hover:text-[#D84315]"
                        title="Preview in the LMS"
                      >
                        {c.title}
                      </a>
                    )}
                    {!c.published && (
                      <span className="ml-2 rounded bg-gray-100 px-1.5 py-0.5 text-xs text-gray-600">
                        Draft
                      </span>
                    )}
                  </td>
                  <td className="py-2 pr-4 whitespace-nowrap text-gray-700">
                    {c.priceUsd === null
                      ? "Not set"
                      : c.priceUsd === 0
                        ? "Free"
                        : formatUsd(c.priceUsd)}
                    {c.listPriceUsd !== null &&
                      c.priceUsd !== null &&
                      c.priceUsd < c.listPriceUsd && (
                        <span className="ml-1 text-xs text-gray-500 line-through">
                          {formatUsd(c.listPriceUsd)}
                        </span>
                      )}
                  </td>
                  <td className="py-2 pr-4 text-right tabular-nums">
                    {c.learners}
                  </td>
                  <td className="py-2 pr-4 text-right tabular-nums">
                    {c.avgProgress}%
                  </td>
                  <td className="py-2 pr-4 text-right tabular-nums">
                    {c.completed}
                  </td>
                  {showRevenue && (
                    <>
                      <td className="py-2 pr-4 text-right tabular-nums">
                        {c.sales}
                      </td>
                      <td className="py-2 text-right tabular-nums">
                        {formatNaira(c.revenueNgn)}
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
