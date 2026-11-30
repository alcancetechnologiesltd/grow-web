"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Copy,
  Loader2,
  Send,
  Square,
  Trash2,
  FlaskConical,
} from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";
import { useVerifiedUser } from "../../../components/VerifiedSession";
import {
  AUDIENCE_LABEL,
  DEFAULT_INACTIVE_DAYS,
  INACTIVE_DAY_OPTIONS,
  audienceCount,
  cancelCampaign,
  deleteCampaign,
  duplicateCampaign,
  fetchCampaign,
  previewCampaign,
  sendTestCampaign,
  startCampaign,
  updateCampaign,
  type Audience,
  type Campaign,
  type CampaignFields,
} from "../../../../lib/marketing-api";
import { CampaignBadge } from "../badges";
import InactiveLearners from "../InactiveLearners";

const AUDIENCES = Object.keys(AUDIENCE_LABEL) as Audience[];
const NEEDS_COURSE: Audience[] = ["COURSE", "NOT_COURSE", "COURSE_INACTIVE"];
const LMS = "https://lms.alcance.ng";

const FIELDS: (keyof CampaignFields)[] = [
  "name", "subject", "preheader", "body", "ctaLabel", "ctaUrl", "audience", "audienceCourseId", "audienceInactiveDays",
];
const pick = (c: Campaign): CampaignFields =>
  Object.fromEntries(FIELDS.map((k) => [k, c[k] ?? (k === "audience" ? "ALL" : k === "audienceCourseId" || k === "audienceInactiveDays" ? null : "")])) as CampaignFields;

const input =
  "mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]/30 disabled:bg-gray-50 disabled:text-gray-600";

/** Write, preview, test and send one campaign; follow it while it sends. */
export default function CampaignPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const auth = useAuth();
  const me = useVerifiedUser();
  const token = auth?.token;

  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [form, setForm] = useState<CampaignFields | null>(null);
  const [saved, setSaved] = useState<CampaignFields | null>(null);
  const [courses, setCourses] = useState<{ id: string; title: string }[]>([]);
  const [audienceSize, setAudienceSize] = useState<number | null>(null);
  const [preview, setPreview] = useState<string>("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [testTo, setTestTo] = useState("");

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const c = await fetchCampaign(token, id);
      setCampaign(c);
      setForm((f) => (f && c.status === "DRAFT" ? f : pick(c)));
      setSaved(pick(c));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [token, id]);
  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    fetch("/api/courses?skip=0&take=100")
      .then((r) => (r.ok ? r.json() : { items: [] }))
      .then((d) => setCourses((d.items ?? []).map((c: any) => ({ id: c.id, title: c.title }))))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (me?.email && !testTo) setTestTo(me.email);
  }, [me?.email, testTo]);

  // While sending, follow progress.
  useEffect(() => {
    if (campaign?.status !== "SENDING") return;
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [campaign?.status, load]);

  const editable = campaign?.status === "DRAFT";
  const inactive = form?.audience === "COURSE_INACTIVE";
  const noun = (n: number) =>
    inactive ? (n === 1 ? "learner" : "learners") : n === 1 ? "subscriber" : "subscribers";
  const inactiveDays = inactive
    ? form?.audienceInactiveDays || DEFAULT_INACTIVE_DAYS
    : null;
  const dirty = useMemo(
    () => !!form && !!saved && FIELDS.some((k) => (form[k] ?? "") !== (saved[k] ?? "")),
    [form, saved],
  );

  // Live preview and audience size, shortly after typing stops.
  useEffect(() => {
    if (!form || !token) return;
    const t = setTimeout(() => {
      previewCampaign(token, form)
        .then((r) => setPreview(r.html))
        .catch(() => undefined);
    }, 500);
    return () => clearTimeout(t);
  }, [form, token]);
  useEffect(() => {
    if (!form || !token || !editable) return;
    if (NEEDS_COURSE.includes(form.audience) && !form.audienceCourseId) {
      setAudienceSize(null);
      return;
    }
    audienceCount(token, form.audience, form.audienceCourseId, inactiveDays)
      .then((r) => setAudienceSize(r.count))
      .catch(() => setAudienceSize(null));
  }, [form?.audience, form?.audienceCourseId, form?.audienceInactiveDays, token, editable]); // eslint-disable-line react-hooks/exhaustive-deps

  // Warn before leaving with unsaved changes.
  const dirtyRef = useRef(false);
  dirtyRef.current = dirty;
  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  const set = <K extends keyof CampaignFields>(k: K, v: CampaignFields[K]) =>
    setForm((f) => (f ? { ...f, [k]: v } : f));

  /** A reminder's button goes straight back to the course, unless set by hand. */
  const chooseCourse = (courseId: string | null) =>
    setForm((f) => {
      if (!f) return f;
      const next = { ...f, audienceCourseId: courseId };
      const auto = !f.ctaUrl || f.ctaUrl === LMS || f.ctaUrl.startsWith(`${LMS}/courses/`);
      if (f.audience === "COURSE_INACTIVE" && courseId && auto) {
        next.ctaUrl = `${LMS}/courses/${courseId}`;
      }
      return next;
    });

  const act = async (key: string, fn: () => Promise<unknown>, message?: string) => {
    setBusy(key);
    setError(null);
    setNotice(null);
    try {
      await fn();
      if (message) setNotice(message);
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(null);
    }
  };

  const save = () =>
    act("save", async () => {
      const c = await updateCampaign(token, id, form!);
      setCampaign(c);
      setSaved(pick(c));
      setForm(pick(c));
    }, "Draft saved.");

  const sendTest = async () => {
    if (dirty && !(await save())) return;
    await act("test", async () => {
      const r = await sendTestCampaign(token, id, testTo.trim() || undefined);
      setNotice(`Test sent to ${r.to}. Check the inbox (and spam folder).`);
    });
  };

  const send = async () => {
    if (dirty && !(await save())) return;
    const n = audienceSize ?? 0;
    if (
      !window.confirm(
        `Send “${form?.subject}” to ${n.toLocaleString()} ${noun(n)} now?\n\nIt goes out in the background (about ${campaign?.limits?.perMinute ?? 40} a minute). You can stop it while it's sending, but emails already sent can't be recalled.`,
      )
    )
      return;
    await act("send", async () => setCampaign(await startCampaign(token, id)), "Sending has started.");
  };

  if (!campaign || !form) {
    return (
      <div className="py-12 text-center text-gray-600">
        {error ? (
          <p role="alert">{error}</p>
        ) : (
          <>
            <Loader2 className="mr-2 inline h-4 w-4 animate-spin" aria-hidden />
            Loading campaign…
          </>
        )}
      </div>
    );
  }

  const progress = campaign.progress ?? {};
  const done = (progress.SENT ?? 0) + (progress.FAILED ?? 0) + (progress.SKIPPED ?? 0);
  const pct = campaign.recipientCount ? Math.round((done / campaign.recipientCount) * 100) : 0;
  const needsCourse = NEEDS_COURSE.includes(form.audience);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Link href="/su-area/emails" className="inline-flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900">
            <ArrowLeft className="h-4 w-4" aria-hidden /> All campaigns
          </Link>
          <div className="mt-2 flex items-center gap-3">
            <h1 className="text-xl font-bold">{campaign.name}</h1>
            <CampaignBadge status={campaign.status} />
          </div>
          {dirty && <p className="text-sm text-amber-700">Unsaved changes</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!!busy}
            onClick={() =>
              act("dup", async () => {
                const c = await duplicateCampaign(token, id);
                router.push(`/su-area/emails/${c.id}`);
              })
            }
            className="inline-flex items-center gap-2 rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-700 hover:bg-gray-50"
          >
            <Copy className="h-4 w-4" aria-hidden /> Duplicate
          </button>
          {editable && (
            <button
              type="button"
              disabled={!!busy}
              onClick={() => {
                if (window.confirm("Delete this draft?"))
                  act("delete", async () => {
                    await deleteCampaign(token, id);
                    router.push("/su-area/emails");
                  });
              }}
              className="inline-flex items-center gap-2 rounded border border-gray-300 bg-white px-3 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" aria-hidden /> Delete
            </button>
          )}
        </div>
      </div>

      {notice && <div role="status" className="rounded border border-green-100 bg-green-50 p-3 text-sm text-green-800">{notice}</div>}
      {error && <div role="alert" className="rounded border border-red-100 bg-red-50 p-3 text-sm text-red-800">{error}</div>}

      {campaign.status !== "DRAFT" && (
        <div className="rounded-lg bg-white p-5 shadow">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-medium text-gray-900">
                {campaign.status === "SENDING"
                  ? `Sending… ${done.toLocaleString()} of ${campaign.recipientCount.toLocaleString()}`
                  : campaign.status === "SENT"
                    ? `Sent to ${campaign.sentCount.toLocaleString()} of ${campaign.recipientCount.toLocaleString()} ${campaign.audience === "COURSE_INACTIVE" ? "learners" : "subscribers"}`
                    : `Stopped after ${campaign.sentCount.toLocaleString()} of ${campaign.recipientCount.toLocaleString()}`}
              </p>
              <p className="text-sm text-gray-600">
                {AUDIENCE_LABEL[campaign.audience]}
                {campaign.startedAt && ` · started ${new Date(campaign.startedAt).toLocaleString("en-GB")}`}
                {campaign.finishedAt && ` · finished ${new Date(campaign.finishedAt).toLocaleString("en-GB")}`}
              </p>
              <p className="mt-1 text-xs text-gray-500">
                {campaign.failedCount > 0 && `${campaign.failedCount} failed · `}
                {(progress.SKIPPED ?? 0) > 0 && `${progress.SKIPPED} skipped (${campaign.audience === "COURSE_INACTIVE" ? "reminders turned off" : "unsubscribed"} or stopped) · `}
                Sends about {campaign.limits?.perMinute ?? 40} a minute, up to {campaign.limits?.perDay?.toLocaleString() ?? "1,500"} a day; past the daily limit it carries on the next day.
              </p>
            </div>
            {campaign.status === "SENDING" && (
              <button
                type="button"
                disabled={!!busy}
                onClick={() => {
                  if (window.confirm("Stop sending? Emails already sent stay sent."))
                    act("cancel", async () => setCampaign(await cancelCampaign(token, id)), "Sending stopped.");
                }}
                className="inline-flex items-center gap-2 rounded border border-red-200 bg-white px-3 py-2 text-sm text-red-700 hover:bg-red-50"
              >
                <Square className="h-4 w-4" aria-hidden /> Stop sending
              </button>
            )}
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-gray-100" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Sending progress">
            <div className="h-full rounded-full bg-[#D84315] transition-all" style={{ width: `${pct}%` }} />
          </div>
          {(campaign.failures?.length ?? 0) > 0 && (
            <details className="mt-4 text-sm">
              <summary className="cursor-pointer text-gray-700">Failed addresses</summary>
              <ul className="mt-2 space-y-1 text-gray-600">
                {campaign.failures!.map((f) => (
                  <li key={f.email}>
                    {f.email} <span className="text-xs text-gray-500">{f.error}</span>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        <form
          className="space-y-5 rounded-lg bg-white p-5 shadow"
          onSubmit={(e) => {
            e.preventDefault();
            if (editable) save();
          }}
        >
          <fieldset disabled={!editable} className="space-y-5">
            <label className="block">
              <span className="text-sm font-medium text-gray-900">Campaign name</span>
              <span className="block text-xs text-gray-500">Only you see this. Also used to tag links for Google Analytics.</span>
              <input className={input} value={form.name} maxLength={120} onChange={(e) => set("name", e.target.value)} />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-900">Subject line</span>
              <input className={input} value={form.subject} maxLength={150} onChange={(e) => set("subject", e.target.value)} placeholder="New course: Digital Marketing with AI" />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-900">Preview text (optional)</span>
              <span className="block text-xs text-gray-500">Shown after the subject in most inboxes.</span>
              <input className={input} value={form.preheader ?? ""} maxLength={150} onChange={(e) => set("preheader", e.target.value)} />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-gray-900">Message</span>
              <span className="block text-xs text-gray-500">
                Blank line for a new paragraph · <code>- </code> for a list · <code>## </code> for a heading · <code>**bold**</code> · <code>[link text](https://…)</code> · <code>{"{{first_name}}"}</code> for the reader's first name
              </span>
              <textarea className={`${input} min-h-72 font-mono`} value={form.body} maxLength={20000} onChange={(e) => set("body", e.target.value)} />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-gray-900">Button text (optional)</span>
                <input className={input} value={form.ctaLabel ?? ""} maxLength={40} onChange={(e) => set("ctaLabel", e.target.value)} />
              </label>
              <label className="block">
                <span className="text-sm font-medium text-gray-900">Button link</span>
                <input className={input} type="url" value={form.ctaUrl ?? ""} maxLength={500} onChange={(e) => set("ctaUrl", e.target.value)} placeholder="https://grow.alcance.ng/courses" />
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-gray-900">Send to</span>
                <select className={`${input} bg-white`} value={form.audience} onChange={(e) => set("audience", e.target.value as Audience)}>
                  {AUDIENCES.map((a) => (
                    <option key={a} value={a}>{AUDIENCE_LABEL[a]}</option>
                  ))}
                </select>
              </label>
              {needsCourse && (
                <label className="block">
                  <span className="text-sm font-medium text-gray-900">Course</span>
                  <select className={`${input} bg-white`} value={form.audienceCourseId ?? ""} onChange={(e) => chooseCourse(e.target.value || null)}>
                    <option value="">Choose a course</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                </label>
              )}
              {inactive && (
                <label className="block">
                  <span className="text-sm font-medium text-gray-900">Inactive for at least</span>
                  <select
                    className={`${input} bg-white`}
                    value={inactiveDays ?? DEFAULT_INACTIVE_DAYS}
                    onChange={(e) => set("audienceInactiveDays", Number(e.target.value))}
                  >
                    {INACTIVE_DAY_OPTIONS.map((d) => (
                      <option key={d} value={d}>{d} day{d === 1 ? "" : "s"}</option>
                    ))}
                  </select>
                </label>
              )}
            </div>
            {inactive && (
              <div className="rounded border border-blue-100 bg-blue-50 p-3 text-sm text-blue-900">
                <p>
                  A course reminder goes to <strong>every learner enrolled</strong> for longer than this who hasn&apos;t finished the course and hasn&apos;t opened or completed a lesson in it since, whether or not they get marketing emails. It&apos;s counted again when you press Send.
                </p>
                <p className="mt-1">
                  Keep it about this course only. Mentioning other courses, offers or discounts makes it marketing, which needs the learner&apos;s consent.
                </p>
              </div>
            )}
            {editable && (
              <p className="text-sm text-gray-700">
                {needsCourse && !form.audienceCourseId
                  ? "Choose a course to see who this goes to."
                  : audienceSize === null
                    ? "Counting…"
                    : `${audienceSize.toLocaleString()} ${noun(audienceSize)} will get this email.`}
              </p>
            )}
            {editable && inactive && form.audienceCourseId && (
              <InactiveLearners token={token} courseId={form.audienceCourseId} days={inactiveDays ?? DEFAULT_INACTIVE_DAYS} />
            )}
          </fieldset>

          {editable && (
            <div className="space-y-4 border-t border-gray-100 pt-5">
              <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={!!busy || !dirty} className="inline-flex items-center gap-2 rounded border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50 disabled:opacity-50">
                  {busy === "save" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
                  Save draft
                </button>
                <button
                  type="button"
                  onClick={send}
                  disabled={!!busy || !form.subject.trim() || !form.body.trim() || !audienceSize}
                  className="inline-flex items-center gap-2 rounded bg-[#BF360C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A62F0A] disabled:opacity-50"
                >
                  {busy === "send" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Send className="h-4 w-4" aria-hidden />}
                  Send to {audienceSize?.toLocaleString() ?? "…"} {noun(audienceSize ?? 0)}
                </button>
              </div>
              <div className="flex flex-wrap items-end gap-2">
                <label className="min-w-0 flex-1">
                  <span className="text-sm font-medium text-gray-900">Send a test to</span>
                  <input className={input} type="email" value={testTo} onChange={(e) => setTestTo(e.target.value)} />
                </label>
                <button type="button" onClick={sendTest} disabled={!!busy || !form.subject.trim() || !form.body.trim()} className="inline-flex items-center gap-2 rounded border border-gray-300 bg-white px-4 py-2 text-sm text-gray-800 hover:bg-gray-50 disabled:opacity-50">
                  {busy === "test" ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <FlaskConical className="h-4 w-4" aria-hidden />}
                  Send test
                </button>
              </div>
            </div>
          )}
        </form>

        <div className="rounded-lg bg-white p-5 shadow">
          <h2 className="text-sm font-medium text-gray-900">Preview</h2>
          <p className="text-xs text-gray-500">As {me?.name?.split(" ")[0] || "a subscriber"} would see it. The unsubscribe link is added to every email.</p>
          <iframe
            title="Email preview"
            sandbox=""
            srcDoc={preview}
            className="mt-3 h-[720px] w-full rounded border border-gray-200 bg-[#f6f6f6]"
          />
        </div>
      </div>
    </div>
  );
}
