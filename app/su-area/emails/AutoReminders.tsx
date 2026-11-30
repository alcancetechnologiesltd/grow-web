"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { BellRing, Loader2, Play } from "lucide-react";
import { timeAgo } from "../../../lib/admin-api";
import {
  INACTIVE_DAY_OPTIONS,
  fetchAutoReminders,
  previewAutoReminders,
  previewCampaign,
  runAutoReminders,
  saveAutoReminders,
  type AutoReminderSettings,
  type AutoReminderState,
} from "../../../lib/marketing-api";

const input =
  "mt-1 w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]/30";

type Preview = Awaited<ReturnType<typeof previewAutoReminders>>;

/**
 * Automatic course reminders: on/off, when they go out and the email. The
 * server runs them every morning; each run shows in the campaign list.
 */
export default function AutoReminders({ token }: { token: string | null | undefined }) {
  const [state, setState] = useState<AutoReminderState | null>(null);
  const [form, setForm] = useState<AutoReminderSettings | null>(null);
  const [due, setDue] = useState<Preview | null>(null);
  const [html, setHtml] = useState("");
  const [busy, setBusy] = useState<"save" | "run" | "toggle" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadDue = useCallback(() => {
    if (!token) return;
    previewAutoReminders(token).then(setDue).catch(() => setDue(null));
  }, [token]);

  useEffect(() => {
    if (!token) return;
    fetchAutoReminders(token)
      .then((s) => {
        setState(s);
        setForm(s.settings);
      })
      .catch((e) => setError((e as Error).message));
    loadDue();
  }, [token, loadDue]);

  const sampleCourse = due?.courses[0]?.title ?? "Your course";

  // Live preview of the email, with a real course name filled in.
  useEffect(() => {
    if (!form || !token) return;
    const fill = (t: string) => t.replace(/\{\{\s*course\s*\}\}/gi, sampleCourse);
    const t = setTimeout(() => {
      previewCampaign(token, {
        name: "auto-reminder",
        subject: fill(form.subject),
        preheader: fill(form.preheader),
        body: fill(form.body),
        ctaLabel: form.ctaLabel,
        ctaUrl: "https://lms.alcance.ng",
        audience: "COURSE_INACTIVE",
      })
        .then((r) => setHtml(r.html))
        .catch(() => undefined);
    }, 500);
    return () => clearTimeout(t);
  }, [form, token, sampleCourse]);

  const dirty = useMemo(
    () =>
      !!form &&
      !!state &&
      (Object.keys(form) as (keyof AutoReminderSettings)[]).some(
        (k) => k !== "enabled" && form[k] !== state.settings[k],
      ),
    [form, state],
  );

  const set = <K extends keyof AutoReminderSettings>(k: K, v: AutoReminderSettings[K]) =>
    setForm((f) => (f ? { ...f, [k]: v } : f));

  const save = async (change: Partial<AutoReminderSettings>, kind: "save" | "toggle") => {
    setBusy(kind);
    setError(null);
    setNotice(null);
    try {
      const s = await saveAutoReminders(token, change);
      setState(s);
      setForm((f) => (kind === "toggle" && f ? { ...f, enabled: s.settings.enabled } : s.settings));
      setNotice(
        kind === "toggle"
          ? s.settings.enabled
            ? `Automatic reminders are on. They go out every day at ${s.runTime} (Lagos time).`
            : "Automatic reminders are off."
          : "Saved.",
      );
      loadDue();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const runNow = async () => {
    if (
      !window.confirm(
        `Send reminders now to the ${due?.due ?? 0} learner${due?.due === 1 ? "" : "s"} who are due one?\n\nThe same rules apply as the daily run, so nobody is reminded twice.`,
      )
    )
      return;
    setBusy("run");
    setError(null);
    setNotice(null);
    try {
      const r = await runAutoReminders(token);
      setState((s) => (s ? { ...s, lastRun: r } : s));
      setNotice(
        r.queued
          ? `${r.queued} reminder${r.queued === 1 ? "" : "s"} queued. They go out over the next few minutes.`
          : "Nobody is due a reminder right now.",
      );
      loadDue();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  if (!state || !form) {
    return (
      <p className="py-8 text-center text-gray-600">
        {error ?? (
          <>
            <Loader2 className="mr-2 inline h-4 w-4 animate-spin" aria-hidden />
            Loading…
          </>
        )}
      </p>
    );
  }

  const on = state.settings.enabled;
  const last = state.lastRun;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg bg-white p-5 shadow">
        <div className="flex items-start gap-3">
          <BellRing className={`mt-0.5 h-6 w-6 ${on ? "text-[#BF360C]" : "text-gray-500"}`} aria-hidden />
          <div>
            <h2 id="auto-title" className="font-semibold text-gray-900">
              Automatic course reminders are {on ? "on" : "off"}
            </h2>
            <p className="max-w-xl text-sm text-gray-600">
              Every day at {state.runTime} (Lagos time), learners who haven&apos;t opened a lesson in a
              course for {state.settings.days} day{state.settings.days === 1 ? "" : "s"} get a reminder,
              up to {state.settings.maxPerSpell} time{state.settings.maxPerSpell === 1 ? "" : "s"}
              {state.settings.maxPerSpell > 1 ? `, ${state.followUpGapDays} days apart` : ""}. It starts
              over when they come back to the course.
            </p>
          </div>
        </div>
        <label className="relative inline-flex cursor-pointer items-center">
          <input
            type="checkbox"
            role="switch"
            aria-labelledby="auto-title"
            checked={on}
            disabled={!!busy}
            onChange={(e) => save({ enabled: e.target.checked }, "toggle")}
            className="peer sr-only"
          />
          <div className="h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-[#BF360C] peer-checked:after:translate-x-full peer-focus-visible:ring-4 peer-focus-visible:ring-[#D84315]/25 peer-disabled:opacity-60"></div>
        </label>
      </div>

      {(notice || error) && (
        <div
          role={error ? "alert" : "status"}
          className={`rounded border p-3 text-sm ${error ? "border-red-100 bg-red-50 text-red-800" : "border-green-100 bg-green-50 text-green-800"}`}
        >
          {error || notice}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-lg bg-white p-5 shadow">
          <h3 className="font-semibold text-gray-900">Due today</h3>
          {!due ? (
            <p className="mt-2 text-sm text-gray-600">
              <Loader2 className="mr-2 inline h-4 w-4 animate-spin" aria-hidden />
              Checking…
            </p>
          ) : (
            <>
              <p className="mt-1 text-2xl font-bold tabular-nums text-gray-900">{due.due}</p>
              <p className="text-xs text-gray-600">
                learner{due.due === 1 ? "" : "s"} would get a reminder if it ran now
              </p>
              {due.courses.length > 0 && (
                <ul className="mt-3 space-y-1 text-sm">
                  {due.courses.map((c) => (
                    <li key={c.courseId} className="flex justify-between gap-2">
                      <span className="truncate text-gray-800">{c.title}</span>
                      <span className="shrink-0 tabular-nums text-gray-600">
                        {c.due} of {c.inactive} inactive
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <button
                type="button"
                onClick={runNow}
                disabled={!!busy || !due.due || dirty}
                title={dirty ? "Save your changes first" : undefined}
                className="mt-4 inline-flex items-center gap-2 rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 hover:bg-gray-50 disabled:opacity-50"
              >
                {busy === "run" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
                Send now
              </button>
            </>
          )}
          <div className="mt-4 border-t border-gray-100 pt-3 text-sm">
            <p className="font-medium text-gray-900">Last run</p>
            {!last ? (
              <p className="text-gray-600">Not run yet.</p>
            ) : (
              <>
                <p className="text-gray-700">
                  {timeAgo(last.at)} ({last.trigger === "manual" ? "sent by hand" : "daily run"}):{" "}
                  {last.queued} reminder{last.queued === 1 ? "" : "s"}
                </p>
                {last.error && <p className="text-red-700">{last.error}</p>}
                <ul className="mt-1 space-y-0.5">
                  {last.courses.map((c) =>
                    c.campaignId ? (
                      <li key={c.courseId}>
                        <Link href={`/su-area/emails/${c.campaignId}`} className="text-[#BF360C] hover:underline">
                          {c.title}
                        </Link>{" "}
                        <span className="text-gray-600">· {c.queued}</span>
                      </li>
                    ) : null,
                  )}
                </ul>
              </>
            )}
          </div>
        </div>

        <form
          className="space-y-4 rounded-lg bg-white p-5 shadow lg:col-span-2"
          onSubmit={(e) => {
            e.preventDefault();
            const { enabled: _enabled, ...rest } = form;
            save(rest, "save");
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="text-sm font-medium text-gray-900">First reminder after</span>
              <select className={input} value={form.days} onChange={(e) => set("days", Number(e.target.value))}>
                {INACTIVE_DAY_OPTIONS.map((d) => (
                  <option key={d} value={d}>
                    {d} day{d === 1 ? "" : "s"} without activity
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-900">Reminders per quiet spell</span>
              <select className={input} value={form.maxPerSpell} onChange={(e) => set("maxPerSpell", Number(e.target.value))}>
                <option value={1}>1 reminder</option>
                <option value={2}>Up to 2 ({state.followUpGapDays} days apart)</option>
                <option value={3}>Up to 3 ({state.followUpGapDays} days apart)</option>
              </select>
            </label>
          </div>
          <label className="block">
            <span className="text-sm font-medium text-gray-900">Subject</span>
            <input className={input} value={form.subject} maxLength={150} onChange={(e) => set("subject", e.target.value)} />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-gray-900">Preview text</span>
            <input className={input} value={form.preheader} maxLength={150} onChange={(e) => set("preheader", e.target.value)} />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-gray-900">Message</span>
            <textarea className={`${input} min-h-[180px] font-mono`} value={form.body} onChange={(e) => set("body", e.target.value)} />
            <span className="mt-1 block text-xs text-gray-600">
              <code>{"{{course}}"}</code> becomes the course title and <code>{"{{first_name}}"}</code> the
              learner&apos;s first name. Keep it about the course: no other courses, offers or discounts.
            </span>
          </label>
          <label className="block sm:w-1/2">
            <span className="text-sm font-medium text-gray-900">Button label</span>
            <input className={input} value={form.ctaLabel} maxLength={40} onChange={(e) => set("ctaLabel", e.target.value)} />
            <span className="mt-1 block text-xs text-gray-600">The button opens the course in the LMS.</span>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={!!busy || !dirty}
              className="inline-flex items-center gap-2 rounded bg-[#BF360C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A62F0A] disabled:opacity-50"
            >
              {busy === "save" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              Save
            </button>
            {dirty && <span className="text-sm text-amber-700">Unsaved changes</span>}
          </div>

          <div>
            <p className="text-sm font-medium text-gray-900">Preview ({sampleCourse})</p>
            <iframe
              title="Reminder email preview"
              srcDoc={html}
              sandbox=""
              className="mt-1 h-[520px] w-full rounded border border-gray-200 bg-white"
            />
          </div>
        </form>
      </div>
    </div>
  );
}
