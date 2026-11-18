"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Lightbulb } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { timeAgo } from "../../../lib/admin-api";
import {
  fetchCourseLearning,
  fetchFunnel,
  fetchLearning,
  fetchSearchInsights,
  naira,
  pct,
  type CourseLearning,
  type FunnelReport,
  type LearningRow,
  type SearchReport,
} from "../../../lib/ops-api";
import { Card, Loading, Notice, PageTitle, Stat, field } from "../ui";

const TABS = [
  ["sales", "Sales and funnel"],
  ["learning", "Learning"],
  ["search", "Search"],
] as const;

export default function InsightsPage() {
  return (
    <Suspense>
      <Insights />
    </Suspense>
  );
}

function Insights() {
  const router = useRouter();
  const tab = (useSearchParams()?.get("tab") ?? "sales") as (typeof TABS)[number][0];
  return (
    <div className="space-y-6">
      <PageTitle icon={Lightbulb} title="Insights" subtitle="From Grow's own records, so everyone counts, including visitors who declined analytics." />
      <div className="flex gap-6 border-b border-gray-200" role="tablist">
        {TABS.map(([k, label]) => (
          <button
            key={k}
            role="tab"
            aria-selected={tab === k}
            onClick={() => router.replace(`/su-area/insights?tab=${k}`)}
            className={`border-b-2 px-1 pb-3 text-sm font-medium ${tab === k ? "border-[#D84315] text-[#D84315]" : "border-transparent text-gray-600 hover:text-gray-900"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "learning" ? <Learning /> : tab === "search" ? <SearchTab /> : <Sales />}
    </div>
  );
}

/** Horizontal bar: label, bar, value. One series, so no legend. */
function HBar({ label, value, max, display, note }: { label: React.ReactNode; value: number; max: number; display: string; note?: string }) {
  const w = max > 0 ? Math.max(value > 0 ? 2 : 0, (value / max) * 100) : 0;
  return (
    <div className="grid grid-cols-[minmax(8rem,14rem)_1fr_auto] items-center gap-3 text-sm">
      <span className="truncate text-gray-700" title={typeof label === "string" ? label : undefined}>{label}</span>
      <div className="h-5 rounded-r bg-gray-100" title={`${typeof label === "string" ? label : ""}: ${display}${note ? ` (${note})` : ""}`}>
        <div className="h-full rounded-r bg-[#D84315]" style={{ width: `${w}%` }} />
      </div>
      <span className="w-24 text-right tabular-nums text-gray-900">
        {display}
        {note && <span className="block text-xs text-gray-500">{note}</span>}
      </span>
    </div>
  );
}

function Sales() {
  const auth = useAuth();
  const [days, setDays] = useState(30);
  const [data, setData] = useState<FunnelReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!auth?.token) return;
    setData(null);
    fetchFunnel(auth.token, days).then(setData).catch((e) => setError((e as Error).message));
  }, [auth?.token, days]);

  if (error) return <Notice kind="error">{error}</Notice>;
  if (!data) return <Loading />;
  const c = data.cohort;
  const steps: [string, number][] = [
    ["Created an account", c.signups],
    ["Verified their email", c.verified],
    ["Started a checkout", c.startedCheckout],
    ["Paid for a course", c.paid],
    ["Have a course (paid, free or given)", c.ownsCourse],
    ["Completed a lesson", c.learning],
  ];
  const maxMonth = Math.max(...data.months.map((m) => m.revenueNgn), 0);
  const maxCourse = Math.max(...data.courses.map((x) => x.revenueNgn), 0);

  return (
    <div className="space-y-6">
      <select className={field} value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Period">
        <option value={7}>Last 7 days</option>
        <option value={30}>Last 30 days</option>
        <option value={90}>Last 90 days</option>
        <option value={365}>Last 12 months</option>
      </select>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="Revenue" value={naira(data.window.revenueNgn)} note={`${data.window.paid} sales to ${data.window.buyers} buyers`} />
        <Stat label="Checkout to payment" value={pct(data.window.conversion)} note={`${data.window.checkoutsStarted} checkouts started`} />
        <Stat label="Average order" value={data.window.averageOrderNgn == null ? "–" : naira(data.window.averageOrderNgn)} />
        <Stat
          label="Buy more than one course"
          value={pct(data.repeatBuyers.buyers ? data.repeatBuyers.repeat / data.repeatBuyers.buyers : null)}
          note={`${data.repeatBuyers.repeat} of ${data.repeatBuyers.buyers} buyers, all time`}
        />
      </div>

      <Card title={`From sign-up to learning: people who joined in the last ${days} days`}>
        <div className="space-y-2">
          {steps.map(([label, v]) => (
            <HBar key={label} label={label} value={v} max={c.signups} display={v.toLocaleString()} note={c.signups ? pct(v / c.signups) : undefined} />
          ))}
        </div>
        <p className="mt-4 text-xs text-gray-500">Each bar is the share of new accounts that got that far. The biggest drop is where to improve first.</p>
      </Card>

      <Card title="Revenue by month (last 12 months)">
        {maxMonth === 0 && <p className="mb-2 text-sm text-gray-600">No sales in the last 12 months yet.</p>}
        <div className="flex h-48 items-end gap-1.5" role="img" aria-label="Revenue by month">
          {data.months.map((m) => (
            <div key={m.month} className="group flex h-full flex-1 flex-col justify-end" title={`${m.month}: ${naira(m.revenueNgn)} from ${m.sales} sales`}>
              <div className="rounded-t bg-[#D84315] group-hover:bg-[#BF360C]" style={{ height: `${maxMonth ? Math.max(m.revenueNgn > 0 ? 2 : 0, (m.revenueNgn / maxMonth) * 100) : 0}%` }} />
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-1.5 text-[10px] text-gray-500">
          {data.months.map((m) => (
            <span key={m.month} className="flex-1 text-center">{new Date(`${m.month}-01T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" })}</span>
          ))}
        </div>
      </Card>

      <Card title={`Courses in the last ${days} days`}>
        {data.courses.length === 0 ? (
          <p className="text-sm text-gray-600">No checkouts in this period.</p>
        ) : (
          <div className="space-y-3">
            {data.courses.map((x) => (
              <HBar key={x.courseId} label={x.title} value={x.revenueNgn} max={maxCourse} display={naira(x.revenueNgn)} note={`${x.sales} of ${x.checkouts} checkouts paid`} />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

function Learning() {
  const auth = useAuth();
  const [rows, setRows] = useState<LearningRow[] | null>(null);
  const [courseId, setCourseId] = useState<string>("");
  const [detail, setDetail] = useState<CourseLearning | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!auth?.token) return;
    fetchLearning(auth.token)
      .then((r) => {
        setRows(r.items);
        setCourseId((id) => id || r.items.find((i) => i.owners > 0)?.courseId || r.items[0]?.courseId || "");
      })
      .catch((e) => setError((e as Error).message));
  }, [auth?.token]);
  useEffect(() => {
    if (!auth?.token || !courseId) return;
    setDetail(null);
    fetchCourseLearning(auth.token, courseId).then(setDetail).catch((e) => setError((e as Error).message));
  }, [auth?.token, courseId]);

  if (error) return <Notice kind="error">{error}</Notice>;
  if (!rows) return <Loading />;
  const maxDone = detail ? Math.max(detail.owners, ...detail.lessons.map((l) => l.completed)) : 0;
  const worst = detail ? [...detail.lessons].sort((a, b) => b.dropFromPrevious - a.dropFromPrevious).filter((l) => l.dropFromPrevious > 0).slice(0, 3) : [];

  return (
    <div className="space-y-6">
      <div className="overflow-x-auto rounded-lg bg-white p-4 shadow">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="text-gray-500">
            <tr>
              <th className="py-2 pr-4 font-medium">Course</th>
              <th className="py-2 pr-4 text-right font-medium">Learners</th>
              <th className="py-2 pr-4 text-right font-medium">Started</th>
              <th className="py-2 pr-4 text-right font-medium">Finished</th>
              <th className="py-2 pr-4 text-right font-medium">Average progress</th>
              <th className="py-2 pr-4 text-right font-medium" title="Did a lesson 7 days or more after getting the course">Still learning after 7 days</th>
              <th className="py-2 text-right font-medium">After 30 days</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.courseId} className={`border-t border-gray-100 ${r.courseId === courseId ? "bg-orange-50" : ""}`}>
                <td className="py-2.5 pr-4">
                  <button className="text-left font-medium text-gray-900 hover:text-[#D84315] hover:underline" onClick={() => setCourseId(r.courseId)}>
                    {r.title}
                  </button>
                  {!r.published && <span className="ml-2 text-xs text-gray-500">(draft)</span>}
                </td>
                <td className="py-2.5 pr-4 text-right tabular-nums">{r.owners}</td>
                <td className="py-2.5 pr-4 text-right tabular-nums">{r.started} <span className="text-xs text-gray-500">{r.owners ? pct(r.started / r.owners) : ""}</span></td>
                <td className="py-2.5 pr-4 text-right tabular-nums">{r.completed} <span className="text-xs text-gray-500">{r.owners ? pct(r.completed / r.owners) : ""}</span></td>
                <td className="py-2.5 pr-4 text-right tabular-nums">{r.avgProgress}%</td>
                <td className="py-2.5 pr-4 text-right tabular-nums">{pct(r.retention7)}</td>
                <td className="py-2.5 text-right tabular-nums">{pct(r.retention30)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {!detail ? (
        courseId ? <Loading /> : null
      ) : (
        <>
          <Card title={`Where learners stop: ${detail.title}`}>
            {detail.lessons.length === 0 ? (
              <p className="text-sm text-gray-600">This course has no lessons yet.</p>
            ) : (
              <>
                {worst.length > 0 && (
                  <p className="mb-4 text-sm text-gray-700">
                    Biggest drops: {worst.map((w, i) => <span key={w.lessonId}>{i > 0 && "; "}<strong>{w.title}</strong> (−{w.dropFromPrevious})</span>)}.
                    Shorten, split or clarify these lessons first.
                  </p>
                )}
                <div className="space-y-1.5">
                  <HBar label="Own the course" value={detail.owners} max={maxDone} display={String(detail.owners)} />
                  {detail.lessons.map((l, i) => (
                    <HBar
                      key={l.lessonId}
                      label={<span><span className="text-gray-400">{i + 1}.</span> {l.title}</span>}
                      value={l.completed}
                      max={maxDone}
                      display={String(l.completed)}
                      note={l.dropFromPrevious ? `−${l.dropFromPrevious}` : undefined}
                    />
                  ))}
                </div>
              </>
            )}
          </Card>
          <Card title="Quizzes">
            {detail.quizzes.length === 0 ? (
              <p className="text-sm text-gray-600">No quizzes in this course.</p>
            ) : (
              <ul className="divide-y divide-gray-100">
                {detail.quizzes.map((q) => (
                  <li key={q.quizId} className="py-3 text-sm">
                    <p className="font-medium text-gray-900">{q.title}</p>
                    <p className="text-gray-600">
                      {q.learners} learners · {q.attempts} attempts · pass first time {pct(q.firstTryPassRate)} · passed in the end {pct(q.eventuallyPassed)} · average score {q.averageScore ?? "–"}%
                    </p>
                    {q.hardest.length > 0 && (
                      <ul className="mt-2 space-y-1">
                        {q.hardest.map((h) => (
                          <li key={h.number} className="text-gray-700">
                            <span className="font-medium">Q{h.number}</span> wrong {pct(h.wrongRate)} of {h.answered} times: <span className="text-gray-600">{h.text}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

function SearchTab() {
  const auth = useAuth();
  const [days, setDays] = useState(30);
  const [data, setData] = useState<SearchReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (!auth?.token) return;
    setData(null);
    fetchSearchInsights(auth.token, days).then(setData).catch((e) => setError((e as Error).message));
  }, [auth?.token, days]);
  if (error) return <Notice kind="error">{error}</Notice>;
  if (!data) return <Loading />;
  const max = Math.max(...data.top.map((t) => t.count), 0);
  return (
    <div className="space-y-6">
      <select className={field} value={days} onChange={(e) => setDays(Number(e.target.value))} aria-label="Period">
        <option value={7}>Last 7 days</option>
        <option value={30}>Last 30 days</option>
        <option value={90}>Last 90 days</option>
      </select>
      <div className="grid grid-cols-3 gap-3">
        <Stat label="Searches" value={data.searches.toLocaleString()} />
        <Stat label="Found nothing" value={pct(data.emptyRate)} tone={(data.emptyRate ?? 0) > 0.2 ? "warn" : undefined} />
        <Stat label="Different searches" value={data.distinctTerms.toLocaleString()} />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="What people search for">
          {data.top.length === 0 ? (
            <p className="text-sm text-gray-600">No searches yet.</p>
          ) : (
            <div className="space-y-2">
              {data.top.map((t) => (
                <HBar
                  key={t.term}
                  label={<Link href={`/courses?q=${encodeURIComponent(t.term)}`} target="_blank" className="hover:text-[#D84315] hover:underline">{t.term}</Link>}
                  value={t.count}
                  max={max}
                  display={String(t.count)}
                  note={t.avgResults === 0 ? "no results" : `${t.avgResults} results`}
                />
              ))}
            </div>
          )}
        </Card>
        <Card title="Searches that found nothing">
          {data.empty.length === 0 ? (
            <p className="text-sm text-gray-600">Every search found something. 👍</p>
          ) : (
            <>
              <p className="mb-3 text-sm text-gray-600">Ideas for new courses, or words to add to existing course descriptions.</p>
              <ul className="divide-y divide-gray-100 text-sm">
                {data.empty.map((t) => (
                  <li key={t.term} className="flex justify-between gap-3 py-2">
                    <span className="text-gray-900">{t.term}</span>
                    <span className="text-gray-500">{t.count}× · {timeAgo(t.last)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
