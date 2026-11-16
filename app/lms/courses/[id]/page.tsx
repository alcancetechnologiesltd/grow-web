"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  FileText,
  ListChecks,
  Loader2,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";
import { useLmsBase } from "../../LmsShell";
import YouTubePlayer, {
  PlaybackProgress,
} from "../../components/YouTubePlayer";
import {
  fetchLearnerCourse,
  LearnerCourse,
  Lesson,
  LessonContent,
  orderedLessons,
  Quiz,
  saveLessonProgress,
  sortContents,
  submitQuiz,
  youTubeId,
} from "../../../../lib/lms";
import { enrolInCourse } from "../../../../lib/membership-api";
import { sanitizeHtml } from "../../../../lib/sanitize-html";

/** Share of a video that counts as watched. */
const COMPLETE_AT = 90;

export default function CoursePlayerPage() {
  const { id: courseId } = useParams<{ id: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const base = useLmsBase();
  const auth = useAuth();

  const [course, setCourse] = useState<LearnerCourse | null>(null);
  const [error, setError] = useState<{
    status?: number;
    message: string;
  } | null>(null);
  const [completed, setCompleted] = useState<Record<string, boolean>>({});
  const [courseProgress, setCourseProgress] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const c = await fetchLearnerCourse(courseId, auth?.token);
      setCourse(c);
      setCourseProgress(c.progress?.progress ?? 0);
      const done: Record<string, boolean> = {};
      c.modules.forEach((m) =>
        m.lessons.forEach((l) => (done[l.id] = !!l.progress?.completed)),
      );
      setCompleted(done);
    } catch (err) {
      const e = err as Error & { status?: number };
      setError({ status: e.status, message: e.message });
    }
  }, [courseId, auth?.token]);

  useEffect(() => {
    if (auth?.token) load();
  }, [auth?.token, load]);

  const flat = useMemo(() => (course ? orderedLessons(course) : []), [course]);
  const requested = search.get("lesson");
  const currentIndex = useMemo(() => {
    if (!flat.length) return -1;
    const byParam = flat.findIndex((x) => x.lesson.id === requested);
    if (byParam >= 0) return byParam;
    const firstOpen = flat.findIndex((x) => !completed[x.lesson.id]);
    return firstOpen >= 0 ? firstOpen : 0;
    // `completed` intentionally read once per lesson change via requested
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flat, requested]);
  const current = currentIndex >= 0 ? flat[currentIndex] : null;

  const goTo = (index: number) => {
    const target = flat[index];
    if (!target) return;
    setSidebarOpen(false);
    router.replace(`${base}/courses/${courseId}?lesson=${target.lesson.id}`, {
      scroll: false,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const markDone = (lessonId: string, progress?: number) => {
    setCompleted((s) => ({ ...s, [lessonId]: true }));
    if (progress !== undefined) setCourseProgress(progress);
  };

  if (error) {
    if (error.status === 403) {
      return (
        <Notice
          title="Start this course"
          text="This course is included in your membership. Start it to see the lessons."
          action={
            <button
              type="button"
              onClick={async () => {
                try {
                  await enrolInCourse(courseId, auth?.token);
                  load();
                } catch (err) {
                  setError({ message: (err as Error).message });
                }
              }}
              className="mt-6 rounded bg-[#D84315] px-5 py-2.5 text-sm font-medium text-white"
            >
              Start course
            </button>
          }
        />
      );
    }
    return (
      <Notice
        title="Couldn't open this course"
        text={error.message}
        action={<RetryButton onClick={load} />}
      />
    );
  }

  if (!course) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-gray-600">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Loading course…
      </div>
    );
  }

  if (!current) {
    return (
      <Notice
        title={course.title}
        text="Lessons for this course are being added. Check back soon."
        action={
          <Link
            href={base || "/"}
            className="mt-6 inline-block text-sm underline"
          >
            Back to my learning
          </Link>
        }
      />
    );
  }

  const doneCount = flat.filter((x) => completed[x.lesson.id]).length;

  const outline = (
    <nav aria-label="Course lessons" className="space-y-5">
      {[...course.modules]
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((m) => (
          <div key={m.id}>
            <p className="px-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
              {m.title}
            </p>
            <ul className="mt-2 space-y-0.5">
              {[...m.lessons]
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                .map((l) => {
                  const index = flat.findIndex((x) => x.lesson.id === l.id);
                  const active = index === currentIndex;
                  return (
                    <li key={l.id}>
                      <button
                        type="button"
                        onClick={() => goTo(index)}
                        className={`flex w-full items-start gap-2 rounded px-2 py-2 text-left text-sm ${
                          active
                            ? "bg-orange-50 font-medium text-[#BF360C]"
                            : "text-gray-700 hover:bg-gray-100"
                        }`}
                        aria-current={active ? "step" : undefined}
                      >
                        {completed[l.id] ? (
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-green-600"
                            aria-label="Completed"
                          />
                        ) : (
                          <Circle
                            className="mt-0.5 h-4 w-4 shrink-0 text-gray-300"
                            aria-hidden
                          />
                        )}
                        <span>{l.title}</span>
                      </button>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
    </nav>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href={base || "/"}
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            ← My learning
          </Link>
          <h1 className="mt-1 text-xl font-bold leading-snug">
            {course.title}
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-40">
            <div className="h-2 rounded-full bg-gray-200" aria-hidden>
              <div
                className="h-2 rounded-full bg-[#D84315]"
                style={{ width: `${Math.round(courseProgress)}%` }}
              />
            </div>
            <p className="mt-1 text-xs text-gray-600">
              {doneCount} of {flat.length} lessons ·{" "}
              {Math.round(courseProgress)}%
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded border border-gray-300 p-2 lg:hidden"
            aria-label="Show lessons"
          >
            <Menu className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <aside className="hidden rounded-lg border border-gray-200 bg-white p-3 lg:block lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto">
          {outline}
        </aside>

        {sidebarOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <div
              className="absolute inset-y-0 left-0 w-80 max-w-[85%] overflow-y-auto bg-white p-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-4 flex items-center justify-between">
                <p className="font-semibold">Lessons</p>
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close lessons"
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>
              {outline}
            </div>
          </div>
        )}

        <section className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
            {current.module.title}
          </p>
          <h2 className="mt-1 text-2xl font-bold leading-snug">
            {current.lesson.title}
          </h2>

          <LessonView
            key={current.lesson.id}
            lesson={current.lesson}
            isComplete={!!completed[current.lesson.id]}
            token={auth?.token}
            onCompleted={(progress) => markDone(current.lesson.id, progress)}
            onQuizPassed={() => {
              markDone(current.lesson.id);
              load();
            }}
          />

          <div className="mt-10 flex items-center justify-between border-t border-gray-200 pt-6">
            <button
              type="button"
              onClick={() => goTo(currentIndex - 1)}
              disabled={currentIndex <= 0}
              className="inline-flex items-center gap-1 text-sm text-gray-700 hover:text-gray-900 disabled:invisible"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden /> Previous
            </button>
            {currentIndex < flat.length - 1 ? (
              <button
                type="button"
                onClick={() => goTo(currentIndex + 1)}
                className="inline-flex items-center gap-1 rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white hover:bg-[#BF360C]"
              >
                Next lesson <ArrowRight className="h-4 w-4" aria-hidden />
              </button>
            ) : doneCount === flat.length ? (
              <p className="text-sm font-medium text-green-700">
                You&apos;ve finished this course. 🎉
              </p>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}

/** One lesson: its contents in order, completion, and any quizzes. */
function LessonView({
  lesson,
  isComplete,
  token,
  onCompleted,
  onQuizPassed,
}: {
  lesson: Lesson;
  isComplete: boolean;
  token?: string | null;
  onCompleted: (courseProgress?: number) => void;
  onQuizPassed: () => void;
}) {
  const contents = sortContents(lesson.contents);
  const hasQuiz = lesson.quizzes.length > 0;
  const hasVideo = contents.some(
    (c) => c.contentType === "VIDEO" && c.mediaUrl,
  );
  const resumeAt = lesson.progress?.metadata?.positionSeconds ?? 0;
  const [saving, setSaving] = useState(false);
  const completedRef = useRef(isComplete);
  completedRef.current = isComplete;

  const save = useCallback(
    async (p: {
      positionSeconds?: number;
      watchedPercent?: number;
      completed?: boolean;
    }) => {
      try {
        const res = await saveLessonProgress(lesson.id, p, token);
        if (res.completed && !completedRef.current)
          onCompleted(res.courseProgress);
      } catch {
        // progress is retried on the next report
      }
    },
    [lesson.id, token, onCompleted],
  );

  const onPlayback = (p: PlaybackProgress) =>
    save({
      positionSeconds: p.positionSeconds,
      watchedPercent: p.watchedPercent,
      completed: !hasQuiz && (p.ended || p.watchedPercent >= COMPLETE_AT),
    });

  return (
    <div className="mt-6 space-y-6">
      {contents.map((c, i) => (
        <ContentBlock
          key={c.id ?? i}
          content={c}
          resumeAt={i === 0 ? resumeAt : 0}
          onPlayback={onPlayback}
        />
      ))}

      {!hasQuiz && !isComplete && !hasVideo && (
        <button
          type="button"
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            await save({ completed: true, watchedPercent: 100 });
            setSaving(false);
          }}
          className="inline-flex items-center gap-2 rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <CheckCircle2 className="h-4 w-4" aria-hidden />
          )}
          Mark as complete
        </button>
      )}
      {!hasQuiz && !isComplete && hasVideo && (
        <p className="text-sm text-gray-600">
          This lesson is marked complete when you&apos;ve watched the video.
        </p>
      )}
      {isComplete && (
        <p className="inline-flex items-center gap-2 text-sm font-medium text-green-700">
          <CheckCircle2 className="h-4 w-4" aria-hidden /> Lesson complete
        </p>
      )}

      {lesson.quizzes.map((q) => (
        <QuizPanel key={q.id} quiz={q} token={token} onPassed={onQuizPassed} />
      ))}
    </div>
  );
}

function ContentBlock({
  content,
  resumeAt,
  onPlayback,
}: {
  content: LessonContent;
  resumeAt: number;
  onPlayback: (p: PlaybackProgress) => void;
}) {
  const title = content.title ? (
    <h3 className="mb-2 font-semibold">{content.title}</h3>
  ) : null;

  if (content.contentType === "VIDEO" && content.mediaUrl) {
    const yt = youTubeId(content.mediaUrl);
    return (
      <div>
        {title}
        {yt ? (
          <YouTubePlayer
            videoId={yt}
            startSeconds={resumeAt}
            onProgress={onPlayback}
          />
        ) : (
          <NativeVideo
            src={content.mediaUrl}
            startSeconds={resumeAt}
            onProgress={onPlayback}
          />
        )}
        {content.text && (
          <p className="mt-3 whitespace-pre-wrap text-gray-700">
            {content.text}
          </p>
        )}
      </div>
    );
  }
  if (content.contentType === "AUDIO" && content.mediaUrl) {
    return (
      <div>
        {title}
        <audio controls src={content.mediaUrl} className="w-full" />
      </div>
    );
  }
  if (content.contentType === "DOCUMENT" && content.mediaUrl) {
    return (
      <a
        href={content.mediaUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 rounded-lg border border-gray-200 bg-white p-4 hover:border-[#D84315]"
      >
        <FileText className="h-6 w-6 text-[#D84315]" aria-hidden />
        <span className="font-medium">{content.title || "Open document"}</span>
      </a>
    );
  }
  if (content.contentType === "HTML" && content.text) {
    return (
      <div>
        {title}
        <HtmlBlock html={content.text} />
      </div>
    );
  }
  if (content.text) {
    return (
      <div className="rounded-lg bg-white p-5 shadow-sm">
        {title}
        <p className="whitespace-pre-wrap leading-relaxed text-gray-800">
          {content.text}
        </p>
      </div>
    );
  }
  return null;
}

function HtmlBlock({ html }: { html: string }) {
  const [safe, setSafe] = useState("");
  useEffect(() => setSafe(sanitizeHtml(html)), [html]);
  return (
    <div
      className="prose max-w-none rounded-lg bg-white p-5 shadow-sm"
      // Sanitized: scripts, embeds, event handlers and javascript: URLs removed.
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  );
}

/** Uploaded (e.g. Cloudinary) video with the same watch tracking as YouTube. */
function NativeVideo({
  src,
  startSeconds,
  onProgress,
}: {
  src: string;
  startSeconds: number;
  onProgress: (p: PlaybackProgress) => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const furthest = useRef(0);
  const lastReport = useRef(0);

  const report = (ended = false) => {
    const v = ref.current;
    if (!v || !v.duration) return;
    furthest.current = Math.max(
      furthest.current,
      (v.currentTime / v.duration) * 100,
    );
    onProgress({
      positionSeconds: ended ? 0 : Math.floor(v.currentTime),
      watchedPercent: ended ? 100 : Math.min(100, Math.round(furthest.current)),
      ended,
    });
    lastReport.current = Date.now();
  };

  return (
    <video
      ref={ref}
      src={src}
      controls
      playsInline
      preload="metadata"
      className="aspect-video w-full rounded-lg bg-black"
      onLoadedMetadata={() => {
        if (ref.current && startSeconds > 0)
          ref.current.currentTime = startSeconds;
      }}
      onTimeUpdate={() => {
        if (Date.now() - lastReport.current >= 15000) report();
      }}
      onPause={() => report()}
      onEnded={() => report(true)}
    />
  );
}

function QuizPanel({
  quiz,
  token,
  onPassed,
}: {
  quiz: Quiz;
  token?: string | null;
  onPassed: () => void;
}) {
  const questions = [...quiz.questions].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0),
  );
  const alreadyPassed = !!quiz.attempts?.some((a) => a.passed);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{
    score: number;
    passed: boolean;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const r = await submitQuiz(
        quiz.id,
        Object.entries(answers).map(([questionId, optionId]) => ({
          questionId,
          optionId,
        })),
        token,
      );
      setResult(r);
      if (r.passed) onPassed();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-5">
      <div className="flex items-center gap-2">
        <ListChecks className="h-5 w-5 text-[#D84315]" aria-hidden />
        <h3 className="font-semibold">{quiz.title || "Quiz"}</h3>
        {alreadyPassed && (
          <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs text-green-700">
            Passed
          </span>
        )}
      </div>
      {quiz.description && (
        <p className="mt-2 text-sm text-gray-600">{quiz.description}</p>
      )}
      <ol className="mt-4 space-y-5">
        {questions.map((q, qi) => (
          <li key={q.id}>
            <p className="font-medium">
              {qi + 1}. {q.text}
            </p>
            <div className="mt-2 space-y-1.5">
              {q.options.map((o) => (
                <label
                  key={o.id}
                  className="flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 hover:bg-gray-50"
                >
                  <input
                    type="radio"
                    name={q.id}
                    value={o.id}
                    checked={answers[q.id] === o.id}
                    onChange={() => setAnswers((s) => ({ ...s, [q.id]: o.id }))}
                    className="accent-[#D84315]"
                  />
                  <span className="text-sm">{o.text}</span>
                </label>
              ))}
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={submit}
          disabled={busy || Object.keys(answers).length < questions.length}
          className="rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {busy ? "Checking…" : "Submit answers"}
        </button>
        {result && (
          <p
            className={`text-sm font-medium ${result.passed ? "text-green-700" : "text-red-700"}`}
          >
            You scored {Math.round(result.score)}%.{" "}
            {result.passed
              ? "Passed!"
              : "Not quite. Review the lesson and try again."}
          </p>
        )}
        {error && <p className="text-sm text-red-700">{error}</p>}
      </div>
    </div>
  );
}

function Notice({
  title,
  text,
  action,
}: {
  title: string;
  text: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="mt-2 text-sm text-gray-600">{text}</p>
      {action}
    </div>
  );
}

function RetryButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-6 rounded bg-[#D84315] px-5 py-2.5 text-sm font-medium text-white"
    >
      Try again
    </button>
  );
}
