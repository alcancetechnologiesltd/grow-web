"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FileWarning, RefreshCw } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { timeAgo } from "../../../lib/admin-api";
import { fetchContentHealth, runContentHealth, type ContentReport } from "../../../lib/ops-api";
import { Loading, Notice, PageTitle, Pill, Stat, btnPrimary, field } from "../ui";

const SEV = { error: ["Broken", "bad"], warning: ["Fix soon", "warn"], info: ["Note", "muted"] } as const;

/** Broken videos, empty lessons, quizzes without answers, missing basics. */
export default function ContentHealthPage() {
  const auth = useAuth();
  const signedIn = auth?.signedIn;
  const [report, setReport] = useState<ContentReport | null>(null);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [severity, setSeverity] = useState<"" | "error" | "warning" | "info">("");

  useEffect(() => {
    if (!signedIn) return;
    fetchContentHealth().then(setReport).catch((e) => setError((e as Error).message));
  }, [signedIn]);

  const run = async () => {
    setRunning(true);
    setError(null);
    try {
      setReport(await runContentHealth());
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setRunning(false);
    }
  };

  const shown = useMemo(() => (report?.issues ?? []).filter((i) => !severity || i.severity === severity), [report, severity]);
  const byCourse = useMemo(() => {
    const m = new Map<string, { title: string; items: typeof shown }>();
    for (const i of shown) {
      const g = m.get(i.courseId) ?? { title: i.courseTitle, items: [] };
      g.items.push(i);
      m.set(i.courseId, g);
    }
    return [...m.entries()];
  }, [shown]);
  const count = (s: string) => report?.issues.filter((i) => i.severity === s).length ?? 0;

  return (
    <div className="space-y-6">
      <PageTitle
        icon={FileWarning}
        title="Content health"
        subtitle={report?.ranAt ? `Last checked ${timeAgo(report.ranAt)} · ${report.coursesChecked} courses, ${report.videosChecked} videos. Runs every night at 3:00.` : "Not checked yet."}
        action={
          <button className={btnPrimary} onClick={run} disabled={running}>
            <RefreshCw className={`h-4 w-4 ${running ? "animate-spin" : ""}`} aria-hidden />
            {running ? "Checking every course and video…" : "Check now"}
          </button>
        }
      />
      {error && <Notice kind="error">{error}</Notice>}
      {!report ? (
        <Loading />
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3">
            <Stat label="Broken" value={count("error")} tone={count("error") ? "bad" : "good"} note="Learners see an error" />
            <Stat label="Fix soon" value={count("warning")} tone={count("warning") ? "warn" : undefined} note="Missing or empty content" />
            <Stat label="Notes" value={count("info")} note="Drafts and nice-to-haves" />
          </div>
          <select className={field} value={severity} onChange={(e) => setSeverity(e.target.value as any)} aria-label="Show">
            <option value="">Everything</option>
            <option value="error">Broken only</option>
            <option value="warning">Fix soon</option>
            <option value="info">Notes</option>
          </select>
          {report.ranAt && shown.length === 0 ? (
            <p className="rounded-lg bg-white p-10 text-center text-gray-600 shadow">Nothing to fix. 👍</p>
          ) : (
            byCourse.map(([courseId, g]) => (
              <section key={courseId} className="rounded-lg bg-white shadow">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-5 py-3">
                  <h2 className="font-semibold text-gray-900">{g.title}</h2>
                  <Link href={`/su-area/courses/${courseId}`} className="text-sm font-medium text-[#D84315] hover:underline">
                    Open in course editor →
                  </Link>
                </div>
                <ul className="divide-y divide-gray-100">
                  {g.items.map((i, n) => (
                    <li key={n} className="flex flex-wrap items-start gap-3 px-5 py-3 text-sm">
                      <Pill tone={SEV[i.severity][1]}>{SEV[i.severity][0]}</Pill>
                      <div className="min-w-0 flex-1">
                        <p className="text-gray-900">{i.message}</p>
                        <p className="text-xs text-gray-500">{i.where}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </section>
            ))
          )}
        </>
      )}
    </div>
  );
}
