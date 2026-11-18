"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ClipboardCheck, ExternalLink } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { timeAgo } from "../../../lib/admin-api";
import { fetchReviews, gradeSubmission, type ReviewItem, type ReviewPage } from "../../../lib/ops-api";
import { Loading, Notice, PageTitle, Pill, Stat, btn, btnPrimary, field } from "../ui";

/** Final projects and milestones waiting for a review, oldest first. */
export default function ReviewsPage() {
  const auth = useAuth();
  const token = auth?.token;
  const [status, setStatus] = useState<"pending" | "reviewed">("pending");
  const [data, setData] = useState<ReviewPage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!token) return;
    setError(null);
    try {
      setData(await fetchReviews(token, { status, limit: 50 }));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [token, status]);
  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="space-y-6">
      <PageTitle icon={ClipboardCheck} title="Project reviews" subtitle="Grade submissions and send feedback. Learners get an email with your review." />
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Stat label="Waiting for review" value={data?.counts.pending ?? "–"} tone={data?.counts.pending ? "warn" : undefined} />
        <Stat
          label="Oldest waiting"
          value={data?.counts.oldestPendingDays == null ? "–" : `${data.counts.oldestPendingDays} day${data.counts.oldestPendingDays === 1 ? "" : "s"}`}
          tone={(data?.counts.oldestPendingDays ?? 0) > 7 ? "bad" : undefined}
          note="Aim to review within a week"
        />
        <Stat label="Reviewed" value={data?.counts.reviewed ?? "–"} />
      </div>
      <div className="flex gap-6 border-b border-gray-200" role="tablist">
        {(["pending", "reviewed"] as const).map((s) => (
          <button
            key={s}
            role="tab"
            aria-selected={status === s}
            onClick={() => setStatus(s)}
            className={`border-b-2 px-1 pb-3 text-sm font-medium ${status === s ? "border-[#D84315] text-[#D84315]" : "border-transparent text-gray-600 hover:text-gray-900"}`}
          >
            {s === "pending" ? "Waiting" : "Reviewed"}
          </button>
        ))}
      </div>
      {notice && <Notice kind="ok">{notice}</Notice>}
      {error && <Notice kind="error" onRetry={load}>{error}</Notice>}
      {!data ? (
        <Loading label="Loading submissions…" />
      ) : data.items.length === 0 ? (
        <p className="rounded-lg bg-white p-10 text-center text-gray-600 shadow">
          {status === "pending" ? "Nothing waiting. All submissions are reviewed." : "No reviews yet."}
        </p>
      ) : (
        <ul className="space-y-4">
          {data.items.map((r) => (
            <ReviewCard
              key={`${r.kind}-${r.id}`}
              r={r}
              open={open === r.id}
              onToggle={() => setOpen(open === r.id ? null : r.id)}
              onGrade={async (body) => {
                await gradeSubmission(token, r.kind, r.id, body);
                setNotice(`Review sent to ${r.user.name || r.user.email}.`);
                setOpen(null);
                await load();
              }}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function ReviewCard({
  r,
  open,
  onToggle,
  onGrade,
}: {
  r: ReviewItem;
  open: boolean;
  onToggle: () => void;
  onGrade: (b: { grade: number; outcome: "passed" | "needs_work"; feedback: string }) => Promise<void>;
}) {
  const [grade, setGrade] = useState(r.grade ?? 70);
  const [outcome, setOutcome] = useState<"passed" | "needs_work">(r.outcome ?? "passed");
  const [feedback, setFeedback] = useState(r.feedback ?? "");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  return (
    <li className="rounded-lg bg-white p-5 shadow">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Pill tone="muted">{r.kind === "project" ? "Final project" : "Milestone"}</Pill>
            {r.gradedAt && <Pill tone={r.outcome === "needs_work" ? "warn" : "good"}>{r.outcome === "needs_work" ? "Needs work" : "Passed"} · {r.grade}/100</Pill>}
          </div>
          <h2 className="mt-2 font-semibold text-gray-900">{r.course.title}</h2>
          <p className="text-sm text-gray-600">{r.title}</p>
          <p className="mt-1 text-sm text-gray-600">
            By{" "}
            <Link href={`/su-area/users/${r.user.id}`} className="font-medium text-gray-900 hover:text-[#D84315] hover:underline">
              {r.user.name || r.user.email}
            </Link>{" "}
            · submitted {timeAgo(r.submittedAt)}
            {r.gradedAt && ` · reviewed ${timeAgo(r.gradedAt)} by ${r.graderName ?? "an admin"}`}
          </p>
        </div>
        <button className={r.gradedAt ? btn : btnPrimary} onClick={onToggle} aria-expanded={open}>
          {open ? "Close" : r.gradedAt ? "Edit review" : "Review"}
        </button>
      </div>
      <ul className="mt-3 space-y-1">
        {r.repoUrls.map((u) => (
          <li key={u}>
            <a href={u} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 break-all text-sm text-[#D84315] hover:underline">
              {u} <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden />
            </a>
          </li>
        ))}
      </ul>
      {r.note && <p className="mt-2 rounded bg-gray-50 p-3 text-sm text-gray-700">“{r.note}”</p>}
      {r.gradedAt && !open && r.feedback && <p className="mt-3 whitespace-pre-wrap border-l-2 border-[#D84315] pl-3 text-sm text-gray-700">{r.feedback}</p>}
      {open && (
        <form
          className="mt-4 space-y-4 border-t border-gray-100 pt-4"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setErr(null);
            try {
              await onGrade({ grade: Number(grade), outcome, feedback });
            } catch (x) {
              setErr((x as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          <div className="flex flex-wrap gap-4">
            <label>
              <span className="block text-sm font-medium text-gray-900">Grade (0–100)</span>
              <input type="number" min={0} max={100} required className={`${field} mt-1 w-28`} value={grade} onChange={(e) => setGrade(Number(e.target.value))} />
            </label>
            <fieldset>
              <legend className="text-sm font-medium text-gray-900">Result</legend>
              <div className="mt-2 flex gap-4 text-sm">
                <label className="flex items-center gap-2">
                  <input type="radio" name={`o-${r.id}`} checked={outcome === "passed"} onChange={() => setOutcome("passed")} className="accent-[#D84315]" /> Passed
                </label>
                <label className="flex items-center gap-2">
                  <input type="radio" name={`o-${r.id}`} checked={outcome === "needs_work"} onChange={() => setOutcome("needs_work")} className="accent-[#D84315]" /> Needs more work
                </label>
              </div>
            </fieldset>
          </div>
          <label className="block">
            <span className="text-sm font-medium text-gray-900">Feedback for the learner</span>
            <span className="block text-xs text-gray-500">What went well, what to improve, and what to change before resubmitting. Sent by email.</span>
            <textarea required className={`${field} mt-1 min-h-40 w-full`} value={feedback} maxLength={5000} onChange={(e) => setFeedback(e.target.value)} />
          </label>
          {err && <p role="alert" className="text-sm text-red-700">{err}</p>}
          <button type="submit" className={btnPrimary} disabled={busy || !feedback.trim()}>
            {busy ? "Sending…" : "Send review"}
          </button>
        </form>
      )}
    </li>
  );
}
