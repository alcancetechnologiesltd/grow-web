/**
 * Learning site (LMS) helpers. The LMS pages live in this app under /lms but
 * are served on lms.alcance.ng (where /x maps to /lms/x); the hub redirects
 * its own /lms paths there.
 */

/**
 * Public base URL of the learning site: lms.alcance.ng in production, the
 * local /lms pages in development (override with NEXT_PUBLIC_LMS_URL).
 */
export const LMS_URL = (
  process.env.NEXT_PUBLIC_LMS_URL ||
  (process.env.NODE_ENV === "production" ? "https://lms.alcance.ng" : "/lms")
).replace(/\/$/, "");

/** Public base URL of the hub (catalogue, billing, account). */
export const HUB_URL = (
  process.env.NEXT_PUBLIC_HUB_URL || "https://grow.alcance.ng"
).replace(/\/$/, "");

/** Link from the hub to a course in the LMS. */
export const lmsCourseUrl = (courseId: string, lessonId?: string) =>
  `${LMS_URL}/courses/${courseId}${lessonId ? `?lesson=${lessonId}` : ""}`;

// ─── Course data returned by /api/users-courses/:id ─────────────────────────

export type LessonContent = {
  id: string;
  title?: string | null;
  text?: string | null;
  contentType: "TEXT" | "VIDEO" | "AUDIO" | "DOCUMENT" | "HTML";
  mediaUrl?: string | null;
  duration?: number | null;
  order?: number | null;
};

export type QuizOption = { id: string; text: string };
export type QuizQuestion = {
  id: string;
  text: string;
  order?: number | null;
  options: QuizOption[];
};
export type Quiz = {
  id: string;
  title: string;
  description?: string | null;
  questions: QuizQuestion[];
  attempts?: { score?: number | null; passed?: boolean | null }[];
};

/** One learner's submission of a course's final project. */
export type ProjectSubmission = {
  id: string;
  repoUrls: string[];
  submittedAt: string;
  grade?: number | null;
  feedback?: string | null;
  gradedAt?: string | null;
};

/** The final project attached to a course, plus the learner's submissions. */
export type CourseProject = {
  id: string;
  title: string;
  description?: string | null;
  /** Starter or example repository links set by the course author. */
  repoUrls?: string[];
  submissions?: ProjectSubmission[];
};

export type LessonProgressMeta = {
  positionSeconds?: number;
  watchedPercent?: number;
};

export type Lesson = {
  id: string;
  title: string;
  order?: number | null;
  contents: LessonContent[];
  quizzes: Quiz[];
  progress: { completed: boolean; metadata?: LessonProgressMeta | null } | null;
};

export type CourseModule = {
  id: string;
  title: string;
  description?: string | null;
  order?: number | null;
  lessons: Lesson[];
};

export type LearnerCourse = {
  id: string;
  title: string;
  description?: string | null;
  thumbnailUrl?: string | null;
  tutorName?: string | null;
  modules: CourseModule[];
  contents: LessonContent[];
  /** Final project, shown after the last lesson. */
  project?: CourseProject | null;
  progress: { progress: number; completedLessons: number } | null;
};

export type LessonProgressResult = {
  lessonId: string;
  completed: boolean;
  requiresQuiz: boolean;
  watchedPercent: number;
  positionSeconds: number | null;
  courseProgress: number;
  completedLessons: number;
};

const byOrder = <T extends { order?: number | null }>(a: T, b: T) =>
  (a.order ?? 0) - (b.order ?? 0);

/** Modules and lessons in teaching order, flattened for next/previous. */
export function orderedLessons(course: LearnerCourse) {
  return [...course.modules]
    .sort(byOrder)
    .flatMap((m) =>
      [...m.lessons].sort(byOrder).map((l) => ({ module: m, lesson: l })),
    );
}

export const sortContents = (contents: LessonContent[]) =>
  [...contents].sort(byOrder);

/** YouTube video id from watch, youtu.be, embed or shorts URLs. */
export function youTubeId(url?: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    if (host === "youtu.be") return u.pathname.slice(1).split("/")[0] || null;
    if (host === "youtube.com" || host === "youtube-nocookie.com") {
      if (u.searchParams.get("v")) return u.searchParams.get("v");
      const m = u.pathname.match(/^\/(embed|shorts|live)\/([^/?]+)/);
      return m ? m[2] : null;
    }
  } catch {
    // not a URL
  }
  return null;
}

// ─── API calls ───────────────────────────────────────────────────────────────

async function json<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data?.message)
      ? data.message.join(", ")
      : data?.message || data?.error;
    const err = new Error(msg || `Request failed (${res.status})`) as Error & {
      status?: number;
    };
    err.status = res.status;
    throw err;
  }
  return data as T;
}

const authHeaders = (token?: string | null): Record<string, string> =>
  token ? { Authorization: `Bearer ${token}` } : {};

export const fetchLearnerCourse = (courseId: string, token?: string | null) =>
  fetch(`/api/users-courses/${courseId}`, {
    headers: authHeaders(token),
    cache: "no-store",
  }).then((r) => json<LearnerCourse>(r));

export const saveLessonProgress = (
  lessonId: string,
  body: {
    positionSeconds?: number;
    watchedPercent?: number;
    completed?: boolean;
  },
  token?: string | null,
) =>
  fetch(`/api/users-courses/lessons/${lessonId}/progress`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders(token) },
    body: JSON.stringify(body),
    keepalive: true, // lets the last update finish when the page closes
  }).then((r) => json<LessonProgressResult>(r));

export const submitQuiz = (
  quizId: string,
  answers: { questionId: string; optionId: string }[],
  token?: string | null,
) =>
  fetch(`/api/users-courses/quizzes/${quizId}/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...authHeaders(token) },
    body: JSON.stringify({ answers }),
  }).then((r) =>
    json<{ score: number; passed: boolean; attemptNumber: number }>(r),
  );

export type MyCourse = {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  thumbnailUrl?: string | null;
  tutorName?: string | null;
  progress: number;
};

export const fetchMyCourses = (token?: string | null) =>
  fetch(`/api/enrolments/my-enrolments`, {
    headers: authHeaders(token),
    cache: "no-store",
  })
    .then((r) => json<unknown>(r))
    .then((data) => {
      const list = Array.isArray(data)
        ? data
        : ((data as { data?: unknown[]; items?: unknown[] })?.data ??
          (data as { items?: unknown[] })?.items ??
          []);
      return (list as { course?: MyCourse }[])
        .map((e) => e.course)
        .filter((c): c is MyCourse => !!c);
    });
