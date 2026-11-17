/** Client for the admin course editor (via /api/builder/*). */

export type ContentType = "TEXT" | "HTML" | "VIDEO" | "AUDIO" | "DOCUMENT";

export type BuilderContent = {
  id?: string;
  contentType: ContentType;
  title?: string | null;
  text?: string | null;
  mediaUrl?: string | null;
  duration?: number | null;
};

export type BuilderOption = { id?: string; text: string; isCorrect: boolean };
export type BuilderQuestion = {
  id?: string;
  text: string;
  options: BuilderOption[];
};
export type BuilderQuiz = {
  id?: string;
  title: string;
  description?: string | null;
  metadata?: { passThreshold?: number } | null;
  questions: BuilderQuestion[];
};

export type BuilderLesson = {
  id: string;
  title: string;
  order?: number | null;
  contents: BuilderContent[];
  quizzes: BuilderQuiz[];
};

export type BuilderModule = {
  id: string;
  title: string;
  description?: string | null;
  order?: number | null;
  lessons: BuilderLesson[];
};

export type BuilderCourse = {
  id: string;
  title: string;
  slug: string;
  description?: string | null;
  published: boolean;
  thumbnailUrl?: string | null;
  tutorName?: string | null;
  categoryId?: string | null;
  /** Tutor account linked to the course (sees it in the tutor area). */
  tutorId?: string | null;
  /** One-time price in USD; 0 = free, null = not on sale yet. */
  priceUsd?: number | null;
  discountedPriceUsd?: number | null;
  isDiscountActive?: boolean;
  modules: BuilderModule[];
};

export type CourseListItem = {
  id: string;
  title: string;
  slug: string;
  published: boolean;
  thumbnailUrl?: string | null;
  tutorName?: string | null;
  category?: { id: string; name: string } | null;
  moduleCount: number;
  lessonCount: number;
  studentCount: number;
};

export type Category = { id: string; name: string };

export type YouTubeInfo = {
  ok: boolean;
  embeddable: boolean;
  reason?: "embedding_disabled" | "not_found" | "unreachable";
  title?: string | null;
  author?: string | null;
  thumbnailUrl?: string | null;
};

async function call<T>(
  path: string,
  method = "GET",
  body?: unknown,
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`/api/builder/${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data?.message)
      ? data.message.join(", ")
      : data?.message || data?.error;
    throw new Error(msg || `Request failed (${res.status})`);
  }
  return data as T;
}

export const builderApi = (token?: string | null) => ({
  listCourses: () =>
    call<CourseListItem[]>("admin/courses", "GET", undefined, token),
  getCourse: (id: string) =>
    call<BuilderCourse>(`admin/courses/${id}`, "GET", undefined, token),
  createCourse: (data: {
    title: string;
    slug: string;
    description?: string;
    categoryId?: string;
    tutorName?: string;
  }) =>
    call<{ id: string }>(
      "courses",
      "POST",
      { ...data, price: 0, published: false },
      token,
    ),
  updateCourse: (
    id: string,
    data: Partial<{
      title: string;
      description: string;
      categoryId: string | null;
      tutorName: string;
      thumbnailUrl: string;
      published: boolean;
      priceUsd: number | null;
      discountedPriceUsd: number | null;
      isDiscountActive: boolean;
      tutorId: string | null;
    }>,
  ) => call<unknown>(`courses/${id}`, "PATCH", data, token),
  addModule: (courseId: string, title: string) =>
    call<BuilderModule>(
      `admin/courses/${courseId}/modules`,
      "POST",
      { title },
      token,
    ),
  updateModule: (id: string, data: { title?: string; description?: string }) =>
    call<BuilderModule>(`admin/modules/${id}`, "PATCH", data, token),
  deleteModule: (id: string) =>
    call<unknown>(`admin/modules/${id}`, "DELETE", undefined, token),
  addLesson: (moduleId: string, title: string) =>
    call<BuilderLesson>(
      `admin/modules/${moduleId}/lessons`,
      "POST",
      { title },
      token,
    ),
  renameLesson: (id: string, title: string) =>
    call<BuilderLesson>(`admin/lessons/${id}`, "PATCH", { title }, token),
  deleteLesson: (id: string) =>
    call<unknown>(`admin/lessons/${id}`, "DELETE", undefined, token),
  saveContents: (lessonId: string, contents: BuilderContent[]) =>
    call<BuilderContent[]>(
      `admin/lessons/${lessonId}/contents`,
      "PUT",
      {
        contents: contents.map((c) => ({
          contentType: c.contentType,
          ...(c.title ? { title: c.title } : {}),
          ...(c.text ? { text: c.text } : {}),
          ...(c.mediaUrl ? { mediaUrl: c.mediaUrl } : {}),
          ...(c.duration ? { duration: c.duration } : {}),
        })),
      },
      token,
    ),
  saveQuiz: (
    lessonId: string,
    quiz: {
      title: string;
      passThreshold: number;
      questions: BuilderQuestion[];
    },
  ) =>
    call<unknown>(
      `admin/lessons/${lessonId}/quiz`,
      "PUT",
      {
        title: quiz.title,
        passThreshold: quiz.passThreshold,
        questions: quiz.questions.map((q) => ({
          text: q.text,
          options: q.options.map((o) => ({
            text: o.text,
            isCorrect: o.isCorrect,
          })),
        })),
      },
      token,
    ),
  deleteQuiz: (lessonId: string) =>
    call<unknown>(`admin/lessons/${lessonId}/quiz`, "DELETE", undefined, token),
  reorder: (courseId: string, modules: { id: string; lessonIds: string[] }[]) =>
    call<BuilderCourse>(
      `admin/courses/${courseId}/order`,
      "PUT",
      { modules },
      token,
    ),
  youtube: (url: string) =>
    call<YouTubeInfo>(
      `admin/youtube?url=${encodeURIComponent(url)}`,
      "GET",
      undefined,
      token,
    ),
});

export async function fetchCategories(): Promise<Category[]> {
  const res = await fetch("/api/categories?skip=0&take=100", {
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  return (data?.items ?? []) as Category[];
}

/** Unique slug for a new course. */
export function courseSlug(title: string): string {
  const base =
    title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/[\s_-]+/g, "-")
      .slice(0, 60)
      .replace(/^-|-$/g, "") || "course";
  return `${base}-${Math.random().toString(16).slice(2, 8)}`;
}
