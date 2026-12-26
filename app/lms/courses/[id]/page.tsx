"use client";

import { Suspense } from "react";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  FileText,
  FolderGit2,
  ListChecks,
  Loader2,
  Menu,
  PartyPopper,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useAuth } from "../../../contexts/AuthContext";
import { useLmsBase } from "../../LmsShell";
import ModuleCelebration from "../../components/ModuleCelebration";
import MobileLessonBar from "../../components/MobileLessonBar";
import { Milestone } from "../../../../lib/share-progress";
import YouTubePlayer, {
  PlaybackProgress,
} from "../../components/YouTubePlayer";
import {
  CourseProject,
  fetchLearnerCourse,
  LearnerCourse,
  Lesson,
  LessonContent,
  orderedLessons,
  ProjectSubmission,
  Quiz,
  saveLessonProgress,
  sortContents,
  submitQuiz,
  youTubeId,
  HUB_URL,
} from "../../../../lib/lms";
import {
  checkoutPath,
  CourseOffer,
  enrolInFreeCourse,
  formatNgn,
  formatUsd,
  getCourseOffer,
} from "../../../../lib/purchases-api";
import { submitProject } from "../../../../lib/users-courses-api";
import { sanitizeHtml } from "../../../../lib/sanitize-html";
import {
  setLearningContext,
  trackLearning,
} from "../../../analytics/eventTracking";

/** Share of a video that counts as watched. */
const COMPLETE_AT = 90;

function CoursePlayerPageInner() {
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
  const [celebration, setCelebration] = useState<Milestone | null>(null);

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

  // Until authReady the token may not have been read yet: keep showing the
  // loading state (course stays null) rather than a signed-out/empty view.
  const authReady = auth.authReady;
  useEffect(() => {
    if (authReady && auth?.token) load();
  }, [authReady, auth?.token, load]);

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

  // Analytics: the open course and lesson travel with every learning and
  // video event; a lesson_start is sent each time a lesson is opened.
  const courseStarted = useRef(false);
  const onProject = search.get("project") === "1";
  useEffect(() => {
    if (!course) return;
    const base = { course_id: course.id, course_title: course.title };
    if (onProject || !current) {
      setLearningContext({ ...base, lesson_title: "Final project" });
      return;
    }
    setLearningContext({
      ...base,
      module_title: current.module.title,
      lesson_id: current.lesson.id,
      lesson_title: current.lesson.title,
    });
    if (!courseStarted.current) {
      courseStarted.current = true;
      if (!Object.values(completed).some(Boolean))
        trackLearning("course_start");
    }
    trackLearning("lesson_start", { lesson_number: currentIndex + 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course?.id, current?.lesson.id, onProject]);
  useEffect(() => () => setLearningContext(null), []);

  // Lessons are real URLs (pushed, not replaced) so browser Back steps
  // through them instead of leaving the course.
  const lessonHref = (lessonId: string) =>
    `${base}/courses/${courseId}?lesson=${lessonId}`;
  const projectHref = `${base}/courses/${courseId}?project=1`;

  /** For lesson links: close the drawer and scroll to the top of the lesson. */
  const onNavigate = () => {
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const goTo = (index: number) => {
    const target = flat[index];
    if (!target) return;
    router.push(lessonHref(target.lesson.id), { scroll: false });
    onNavigate();
  };

  const goToProject = () => {
    if (!course?.project) return;
    router.push(projectHref, { scroll: false });
    onNavigate();
  };

  // Mobile lessons drawer: Escape closes it, focus moves in on open and back
  // to the button that opened it (top menu or bottom bar) on close.
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const openLessons = (e: React.MouseEvent<HTMLElement>) => {
    openerRef.current = e.currentTarget;
    setSidebarOpen(true);
  };
  useEffect(() => {
    if (!sidebarOpen) return;
    drawerCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSidebarOpen(false);
    };
    document.addEventListener("keydown", onKey);
    const menuButton = openerRef.current;
    return () => {
      document.removeEventListener("keydown", onKey);
      // The drawer is gone by now; if focus went with it, return it to the
      // button that opened the drawer.
      if (
        menuButton &&
        (document.activeElement === document.body ||
          document.activeElement === null)
      ) {
        menuButton.focus();
      }
    };
  }, [sidebarOpen]);

  const sortedModules = useMemo(
    () =>
      course
        ? [...course.modules].sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        : [],
    [course],
  );
  const moduleDone = (
    m: LearnerCourse["modules"][number],
    done: Record<string, boolean>,
  ) => m.lessons.length > 0 && m.lessons.every((l) => done[l.id]);

  /** The milestone for a finished module, or for the course once all are done. */
  const milestoneFor = (
    moduleId: string,
    done: Record<string, boolean>,
  ): Milestone | null => {
    if (!course) return null;
    const m = sortedModules.find((x) => x.id === moduleId);
    if (!m) return null;
    const modulesDone = sortedModules.filter((x) => moduleDone(x, done)).length;
    const total = sortedModules.length;
    const courseDone = modulesDone === total && !course.project;
    return {
      courseId: course.id,
      courseTitle: course.title,
      moduleTitle: courseDone ? null : m.title,
      modulesDone,
      modulesTotal: total,
    };
  };

  /**
   * A quiz was passed: the server marks the lesson complete, so update the
   * lesson, the quiz's attempts and course progress here instead of
   * re-downloading the whole course.
   */
  const onQuizPassed = (
    lessonId: string,
    quizId: string,
    result: { score: number; passed: boolean },
  ) => {
    setCourse((c) =>
      c
        ? {
            ...c,
            modules: c.modules.map((m) => ({
              ...m,
              lessons: m.lessons.map((l) =>
                l.id !== lessonId
                  ? l
                  : {
                      ...l,
                      quizzes: l.quizzes.map((q) =>
                        q.id === quizId
                          ? {
                              ...q,
                              attempts: [
                                ...(q.attempts || []),
                                { score: result.score, passed: true },
                              ],
                            }
                          : q,
                      ),
                    },
              ),
            })),
          }
        : c,
    );
    // Same formula as the server: completed lessons / all lessons.
    const total = flat.length;
    const done = flat.filter(
      (x) => completed[x.lesson.id] || x.lesson.id === lessonId,
    ).length;
    markDone(
      lessonId,
      total ? Math.max(courseProgress, (done / total) * 100) : undefined,
    );
  };

  const markDone = (lessonId: string, progress?: number) => {
    if (progress !== undefined) setCourseProgress(progress);
    if (completed[lessonId]) return;
    const next = { ...completed, [lessonId]: true };
    setCompleted(next);
    const done = flat.find((x) => x.lesson.id === lessonId);
    trackLearning("lesson_complete", {
      lesson_id: lessonId,
      lesson_title: done?.lesson.title,
      module_title: done?.module.title,
      progress: progress !== undefined ? Math.round(progress) : undefined,
    });
    // Finishing the last open lesson of a module is worth celebrating.
    const m = sortedModules.find((x) =>
      x.lessons.some((l) => l.id === lessonId),
    );
    if (m && !moduleDone(m, completed) && moduleDone(m, next)) {
      trackLearning("module_complete", { module_title: m.title });
      setCelebration(milestoneFor(m.id, next));
    }
    if (flat.length && flat.every((x) => next[x.lesson.id])) {
      trackLearning("course_complete", { lessons: flat.length });
    }
  };

  if (error) {
    if (error.status === 403) {
      return (
        <NotOwned
          courseId={courseId}
          token={auth?.token}
          onStarted={load}
          onError={(message) => setError({ message })}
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

  const projectMode = !!course.project && search.get("project") === "1";

  if (!current && !projectMode) {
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

  const role = String(auth?.user?.role || "").toUpperCase();
  const isStaff = ["SUPERADMIN", "ADMIN", "STAFF", "TUTOR"].includes(role);

  const doneCount = flat.filter((x) => completed[x.lesson.id]).length;

  const outline = (
    <nav aria-label="Course lessons" className="space-y-5">
      {[...course.modules]
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((m) => (
          <div key={m.id}>
            <div className="flex items-start justify-between gap-2 px-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                {m.title}
              </p>
              {moduleDone(m, completed) && (
                <button
                  type="button"
                  onClick={() => setCelebration(milestoneFor(m.id, completed))}
                  className="inline-flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-xs font-medium text-[#D84315] hover:bg-orange-50"
                  aria-label={`Share that you finished ${m.title}`}
                >
                  <PartyPopper className="h-3.5 w-3.5" aria-hidden />
                  Share
                </button>
              )}
            </div>
            <ul className="mt-2 space-y-0.5">
              {[...m.lessons]
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                .map((l) => {
                  const index = flat.findIndex((x) => x.lesson.id === l.id);
                  const active = index === currentIndex;
                  return (
                    <li key={l.id}>
                      <Link
                        href={lessonHref(l.id)}
                        scroll={false}
                        onClick={onNavigate}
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
                            className="mt-0.5 h-4 w-4 shrink-0 text-gray-500"
                            aria-hidden
                          />
                        )}
                        <span>{l.title}</span>
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      {course.project && (
        <div className="border-t border-gray-200 pt-4">
          <p className="px-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Finish
          </p>
          <ul className="mt-2 space-y-0.5">
            <li>
              <Link
                href={projectHref}
                scroll={false}
                onClick={onNavigate}
                className={`flex w-full items-start gap-2 rounded px-2 py-2 text-left text-sm ${
                  projectMode
                    ? "bg-orange-50 font-medium text-[#BF360C]"
                    : "text-gray-700 hover:bg-gray-100"
                }`}
                aria-current={projectMode ? "step" : undefined}
              >
                <FolderGit2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#D84315]"
                  aria-hidden
                />
                <span>{course.project.title}</span>
              </Link>
            </li>
          </ul>
        </div>
      )}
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
            onClick={openLessons}
            className="rounded border border-gray-300 p-2 lg:hidden"
            aria-label="Show lessons"
            aria-expanded={sidebarOpen}
            aria-controls="lms-lessons-drawer"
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
          <div className="fixed inset-0 z-30 lg:hidden">
            {/* Backdrop: tapping it closes the drawer (keyboard users have
                the close button and Escape). */}
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 h-full w-full cursor-default bg-black/40"
            />
            <div
              id="lms-lessons-drawer"
              role="dialog"
              aria-modal="true"
              aria-labelledby="lms-lessons-drawer-title"
              className="absolute inset-y-0 left-0 w-80 max-w-[85%] overflow-y-auto bg-white p-4"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 id="lms-lessons-drawer-title" className="font-semibold">
                  Lessons
                </h2>
                <button
                  ref={drawerCloseRef}
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close lessons"
                  className="rounded p-2 text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>
              {outline}
            </div>
          </div>
        )}

        <section className="min-w-0">
          {projectMode && course.project ? (
            <>
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                Final project
              </p>
              <h2 className="mt-1 text-2xl font-bold leading-snug">
                {course.project.title}
              </h2>

              <ProjectPanel
                key={course.project.id}
                project={course.project}
                token={auth?.token}
                isStaff={isStaff}
                onSubmitted={load}
              />

              <div className="mt-10 flex items-center justify-between border-t border-gray-200 pt-6">
                {flat.length > 0 ? (
                  <Link
                    href={lessonHref(flat[flat.length - 1].lesson.id)}
                    scroll={false}
                    onClick={onNavigate}
                    className="inline-flex items-center gap-1 text-sm text-gray-700 hover:text-gray-900"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden /> Previous
                  </Link>
                ) : (
                  <span />
                )}
                <Link
                  href={base || "/"}
                  className="text-sm text-gray-700 hover:text-gray-900"
                >
                  Back to my learning
                </Link>
              </div>
            </>
          ) : current ? (
            <>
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
                onCompleted={(progress) =>
                  markDone(current.lesson.id, progress)
                }
                onQuizPassed={(quizId, result) =>
                  onQuizPassed(current.lesson.id, quizId, result)
                }
              />

              <div className="mt-10 flex items-center justify-between border-t border-gray-200 pt-6">
                {currentIndex > 0 ? (
                  <Link
                    href={lessonHref(flat[currentIndex - 1].lesson.id)}
                    scroll={false}
                    onClick={onNavigate}
                    className="inline-flex items-center gap-1 text-sm text-gray-700 hover:text-gray-900"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden /> Previous
                  </Link>
                ) : (
                  <span />
                )}
                {currentIndex < flat.length - 1 ? (
                  <Link
                    href={lessonHref(flat[currentIndex + 1].lesson.id)}
                    scroll={false}
                    onClick={onNavigate}
                    className="inline-flex items-center gap-1 rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white hover:bg-[#BF360C]"
                  >
                    Next lesson <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                ) : course.project ? (
                  <Link
                    href={projectHref}
                    scroll={false}
                    onClick={onNavigate}
                    className="inline-flex items-center gap-1 rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white hover:bg-[#BF360C]"
                  >
                    Go to final project{" "}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                ) : doneCount === flat.length ? (
                  <p className="text-sm font-medium text-green-700">
                    You&apos;ve finished this course. 🎉
                  </p>
                ) : null}
              </div>
            </>
          ) : null}
        </section>
      </div>

      {/* Room at the end of the page for the phone lesson bar. */}
      <div aria-hidden="true" className="h-(--bottom-bar-h,5rem) lg:hidden" />

      <MobileLessonBar
        label={
          projectMode
            ? "Final project"
            : `Lesson ${currentIndex + 1} of ${flat.length}`
        }
        progress={courseProgress}
        lessonsOpen={sidebarOpen}
        onLessons={openLessons}
        onPrevious={
          projectMode
            ? flat.length > 0
              ? () => goTo(flat.length - 1)
              : undefined
            : currentIndex > 0
              ? () => goTo(currentIndex - 1)
              : undefined
        }
        next={
          projectMode
            ? undefined
            : currentIndex < flat.length - 1
              ? { label: "Next", onClick: () => goTo(currentIndex + 1) }
              : course.project
                ? { label: "Project", onClick: goToProject }
                : undefined
        }
      />

      {celebration && (
        <ModuleCelebration
          milestone={celebration}
          onClose={() => setCelebration(null)}
          continueLabel={
            currentIndex < flat.length - 1
              ? "Next lesson"
              : course.project
                ? "Go to final project"
                : undefined
          }
          onContinue={
            currentIndex < flat.length - 1
              ? () => {
                  setCelebration(null);
                  goTo(currentIndex + 1);
                }
              : course.project
                ? () => {
                    setCelebration(null);
                    goToProject();
                  }
                : undefined
          }
        />
      )}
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
  onQuizPassed: (
    quizId: string,
    result: { score: number; passed: boolean },
  ) => void;
}) {
  const contents = sortContents(lesson.contents);
  const hasQuiz = lesson.quizzes.length > 0;
  const hasVideo = contents.some(
    (c) => c.contentType === "VIDEO" && c.mediaUrl,
  );
  const resumeAt = lesson.progress?.metadata?.positionSeconds ?? 0;
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  // The video can't be watched here (embedding blocked / failed to load) or
  // has ended: let the learner mark the lesson complete by hand.
  const [videoUnavailable, setVideoUnavailable] = useState(false);
  const [videoEnded, setVideoEnded] = useState(false);
  const completedRef = useRef(isComplete);
  completedRef.current = isComplete;

  /** Saves progress; resolves false when the request failed. */
  const save = useCallback(
    async (p: {
      positionSeconds?: number;
      watchedPercent?: number;
      completed?: boolean;
    }): Promise<boolean> => {
      try {
        const res = await saveLessonProgress(lesson.id, p, token);
        if (res.completed && !completedRef.current)
          onCompleted(res.courseProgress);
        return true;
      } catch {
        // playback progress is retried on the next report
        return false;
      }
    },
    [lesson.id, token, onCompleted],
  );

  const onPlayback = (p: PlaybackProgress) => {
    if (p.ended) setVideoEnded(true);
    save({
      positionSeconds: p.positionSeconds,
      watchedPercent: p.watchedPercent,
      completed: !hasQuiz && (p.ended || p.watchedPercent >= COMPLETE_AT),
    });
  };

  const markComplete = async () => {
    setSaving(true);
    setSaveFailed(false);
    const ok = await save({ completed: true, watchedPercent: 100 });
    setSaving(false);
    if (!ok) setSaveFailed(true);
  };

  const showMarkComplete =
    !hasQuiz && !isComplete && (!hasVideo || videoUnavailable || videoEnded);

  return (
    <div className="mt-6 space-y-6">
      {contents.map((c, i) => (
        <ContentBlock
          key={c.id ?? i}
          content={c}
          resumeAt={i === 0 ? resumeAt : 0}
          onPlayback={onPlayback}
          onVideoError={() => setVideoUnavailable(true)}
        />
      ))}

      {showMarkComplete && (
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={markComplete}
            className="inline-flex items-center gap-2 rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <CheckCircle2 className="h-4 w-4" aria-hidden />
            )}
            Mark as complete
          </button>
          {saveFailed && (
            <p role="alert" className="text-sm text-red-700">
              Couldn&apos;t save. Try again.
            </p>
          )}
        </div>
      )}
      {!hasQuiz && !isComplete && hasVideo && !showMarkComplete && (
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
        <QuizPanel
          key={q.id}
          quiz={q}
          token={token}
          onPassed={(result) => onQuizPassed(q.id, result)}
        />
      ))}
    </div>
  );
}

function ContentBlock({
  content,
  resumeAt,
  onPlayback,
  onVideoError,
}: {
  content: LessonContent;
  resumeAt: number;
  onPlayback: (p: PlaybackProgress) => void;
  onVideoError: () => void;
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
            title={content.title ?? undefined}
            startSeconds={resumeAt}
            onProgress={onPlayback}
            onError={onVideoError}
          />
        ) : (
          <NativeVideo
            src={content.mediaUrl}
            startSeconds={resumeAt}
            onProgress={onPlayback}
            onError={onVideoError}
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
  onError,
}: {
  src: string;
  startSeconds: number;
  onProgress: (p: PlaybackProgress) => void;
  onError: () => void;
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
      onError={onError}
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
  onPassed: (result: { score: number; passed: boolean }) => void;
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
      trackLearning("quiz_submit", {
        quiz_title: quiz.title,
        score: r.score,
        passed: r.passed,
      });
      if (r.passed) onPassed(r);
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

/** The course's final project: brief, submission form and past submissions. */
function ProjectPanel({
  project,
  token,
  isStaff,
  onSubmitted,
}: {
  project: CourseProject;
  token?: string | null;
  isStaff: boolean;
  onSubmitted: () => void;
}) {
  const submissions = useMemo(
    () =>
      [...(project.submissions || [])].sort(
        (a, b) =>
          new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
      ),
    [project.submissions],
  );
  const [links, setLinks] = useState<string[]>([""]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const setLink = (index: number, value: string) =>
    setLinks((rows) => rows.map((row, i) => (i === index ? value : row)));

  const addLink = () => setLinks((rows) => [...rows, ""]);

  const removeLink = (index: number) =>
    setLinks((rows) =>
      rows.length === 1 ? [""] : rows.filter((_, i) => i !== index),
    );

  const submit = async () => {
    setError(null);
    setSuccess(false);

    const urls = links.map((s) => s.trim()).filter(Boolean);
    if (!urls.length) {
      setError("Add at least one repository or live API URL.");
      return;
    }
    const invalid = urls.find((u) => !/^(https?:\/\/|git@|ssh:\/\/)/i.test(u));
    if (invalid) {
      setError(`Not a valid URL: ${invalid}`);
      return;
    }

    setBusy(true);
    try {
      await submitProject(project.id, urls, undefined, token ?? undefined);
      setLinks([""]);
      setSuccess(true);
      trackLearning("project_submit", { links: urls.length });
      onSubmitted();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-6 space-y-6">
      {project.description && <HtmlBlock html={project.description} />}

      {!!project.repoUrls?.length && (
        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <h3 className="font-semibold">Starter repositories</h3>
          <ul className="mt-2 space-y-1 text-sm">
            {project.repoUrls.map((url) => (
              <li key={url}>
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all text-[#BF360C] underline"
                >
                  {url}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {isStaff ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          You&apos;re previewing this course as staff. Learners submit their
          repositories here once they are enrolled.
        </div>
      ) : (
        <div className="rounded-lg border border-gray-200 bg-white p-5">
          <h3 className="font-semibold">Submit your project</h3>
          <p className="mt-1 text-sm text-gray-600">
            Add your repository URL and your live API URL. You can submit more
            than once; the newest submission is the one reviewed.
          </p>
          <div className="mt-4 space-y-2">
            {links.map((row, i) => (
              <div key={i} className="flex items-center gap-2">
                <input
                  type="url"
                  value={row}
                  onChange={(e) => setLink(i, e.target.value)}
                  placeholder={
                    i === 0
                      ? "https://github.com/you/project"
                      : "https://your-api.example.com/health"
                  }
                  className="min-w-0 flex-1 rounded border border-gray-300 px-3 py-2 text-sm focus:border-[#D84315] focus:outline-none"
                  aria-label={`Project link ${i + 1}`}
                />
                <button
                  type="button"
                  onClick={() => removeLink(i)}
                  disabled={links.length === 1 && !row}
                  className="rounded border border-gray-300 p-2 text-gray-500 hover:bg-gray-50 disabled:opacity-40"
                  aria-label={`Remove link ${i + 1}`}
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={addLink}
              className="inline-flex items-center gap-1 text-sm text-gray-700 hover:text-gray-900"
            >
              <Plus className="h-4 w-4" aria-hidden /> Add another link
            </button>
            <button
              type="button"
              onClick={submit}
              disabled={busy || !token}
              className="rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
            >
              {busy ? "Submitting…" : "Submit project"}
            </button>
            {success && (
              <p className="text-sm font-medium text-green-700">
                Submitted. Your latest submission is below.
              </p>
            )}
            {error && <p className="text-sm text-red-700">{error}</p>}
          </div>
        </div>
      )}

      <div className="rounded-lg border border-gray-200 bg-white p-5">
        <h3 className="font-semibold">Your submissions</h3>
        {submissions.length === 0 ? (
          <p className="mt-2 text-sm text-gray-600">Nothing submitted yet.</p>
        ) : (
          <ul className="mt-3 space-y-4">
            {submissions.map((s) => (
              <SubmissionRow key={s.id} submission={s} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function SubmissionRow({ submission }: { submission: ProjectSubmission }) {
  return (
    <li className="rounded border border-gray-200 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-medium">
          Submitted{" "}
          {new Date(submission.submittedAt).toLocaleDateString("en-GB", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </p>
        {submission.grade != null && (
          <span className="rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700">
            Grade {submission.grade}
          </span>
        )}
      </div>
      <ul className="mt-2 space-y-1 text-sm">
        {submission.repoUrls.map((url) => (
          <li key={url}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="break-all text-[#BF360C] underline"
            >
              {url}
            </a>
          </li>
        ))}
      </ul>
      {submission.feedback && (
        <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">
          {submission.feedback}
        </p>
      )}
    </li>
  );
}

/** Shown when the learner doesn't own this course: buy it, or start it if free. */
function NotOwned({
  courseId,
  token,
  onStarted,
  onError,
}: {
  courseId: string;
  token?: string | null;
  onStarted: () => void;
  onError: (message: string) => void;
}) {
  const [offer, setOffer] = useState<CourseOffer | null>(null);
  // null: no error. 404 means the course is gone; anything else is retryable.
  const [failed, setFailed] = useState<{ status?: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getCourseOffer(courseId, token)
      .then((o) => {
        if (!cancelled) setOffer(o);
      })
      .catch((err: Error & { status?: number }) => {
        if (!cancelled) setFailed({ status: err?.status });
      });
    return () => {
      cancelled = true;
    };
  }, [courseId, token, attempt]);

  const btn =
    "mt-6 inline-block rounded bg-[#D84315] px-5 py-2.5 text-sm font-medium text-white disabled:opacity-60";

  if (failed && failed.status !== 404) {
    return (
      <Notice
        title="Couldn't load this course"
        text="Check your connection and try again."
        action={
          <RetryButton
            onClick={() => {
              setFailed(null);
              setAttempt((n) => n + 1);
            }}
          />
        }
      />
    );
  }
  if (failed) {
    return (
      <Notice
        title="This course isn't available"
        text="It may have been taken down. Browse the catalogue for other courses."
        action={
          <a href={`${HUB_URL}/courses`} className={btn}>
            Browse courses
          </a>
        }
      />
    );
  }
  if (!offer) {
    return (
      <div className="flex items-center justify-center gap-2 py-24 text-gray-600">
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden /> Loading…
      </div>
    );
  }
  if (offer.free) {
    return (
      <Notice
        title={offer.title}
        text="This course is free. Add it to your courses to see the lessons."
        action={
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await enrolInFreeCourse(courseId, token);
                onStarted();
              } catch (err) {
                setBusy(false);
                onError((err as Error).message);
              }
            }}
            className={btn}
          >
            Start free course
          </button>
        }
      />
    );
  }
  if (!offer.onSale || offer.usd === null) {
    return (
      <Notice
        title={offer.title}
        text="This course isn't on sale yet. Check back soon."
      />
    );
  }
  return (
    <Notice
      title={offer.title}
      text={`Buy this course once for ${formatUsd(offer.usd)}${
        offer.discounted && offer.listPriceUsd
          ? ` (usually ${formatUsd(offer.listPriceUsd)})`
          : ""
      }${
        offer.ngn ? `, ${formatNgn(offer.ngn)} today,` : ""
      } and keep it for good. Nothing renews.`}
      action={
        <a href={`${HUB_URL}${checkoutPath(courseId)}`} className={btn}>
          Buy course
        </a>
      }
    />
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

// Reads the URL query, so it renders inside Suspense (required for prerendering).
export default function CoursePlayerPage(props: any) {
  return (
    <Suspense fallback={null}>
      <CoursePlayerPageInner {...props} />
    </Suspense>
  );
}
