/**
 * The public catalogue for server-rendered pages (catalogue, course and
 * category pages, sitemap). Nothing here is per visitor, so the pages that
 * use it are cached and rebuilt every few minutes; whether the visitor owns a
 * course is looked up in the browser afterwards.
 *
 * A failed backend call throws instead of returning nothing. On a page that
 * has been built before, Next keeps serving the last good copy; on a first
 * build the visitor (or Google) gets a 5xx error page, never a "not
 * available" page that would drop the course from search.
 */
import { cache } from "react";
import { apiKeyHeaders } from "./backend";

/** How often catalogue pages are rebuilt from the API, in seconds. */
export const CATALOG_REVALIDATE = 300;

const base = () =>
  (
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.API_BASE_URL ||
    ""
  ).replace(/\/$/, "");

export class BackendUnavailableError extends Error {
  constructor(path: string, detail: string) {
    super(`Backend unavailable for ${path}: ${detail}`);
    this.name = "BackendUnavailableError";
  }
}

export type CatalogCategory = {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
};

export type CurriculumModule = {
  title: string;
  description: string | null;
  lessons: { title: string }[];
};

export type CatalogCourse = {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  published: boolean;
  isEnrolled?: boolean;
  tutorId: string;
  tutorName: string;
  discountedPrice?: number;
  isDiscountActive?: boolean;
  priceUsd?: number | null;
  discountedPriceUsd?: number | null;
  categoryId?: string;
  thumbnailUrl?: string | null;
  updatedAt?: string;
  category?: CatalogCategory | null;
  moduleCount?: number;
  lessonCount?: number;
  videoCount?: number;
  quizCount?: number;
  curriculum?: CurriculumModule[];
};

async function getJson<T>(path: string): Promise<T | null> {
  let res: Response;
  try {
    res = await fetch(`${base()}${path}`, {
      headers: apiKeyHeaders(),
      next: { revalidate: CATALOG_REVALIDATE },
    });
  } catch (e) {
    throw new BackendUnavailableError(path, (e as Error).message);
  }
  if (res.status === 404) return null;
  if (!res.ok) throw new BackendUnavailableError(path, `HTTP ${res.status}`);
  return (await res.json()) as T;
}

async function getItems<T>(path: string): Promise<T[]> {
  const data = await getJson<{ items?: T[] }>(path);
  return data?.items ?? [];
}

export const getCategories = cache(() =>
  getItems<CatalogCategory>("/api/v1/categories?skip=0&take=50"),
);

/** Published courses, newest first, each with its category attached. */
export const getCourses = cache(async (): Promise<CatalogCourse[]> => {
  const [courses, categories] = await Promise.all([
    getItems<CatalogCourse>("/api/v1/courses?skip=0&take=100"),
    getCategories(),
  ]);
  // An empty catalogue means something is wrong upstream: never cache it.
  if (courses.length === 0) {
    throw new BackendUnavailableError("/api/v1/courses", "no courses returned");
  }
  return courses
    .filter((c) => c.published !== false)
    .map((c) => withCategory(c, categories));
});

/** One course by slug or id, with its category; null when there is none. */
export const getCourse = cache(
  async (idOrSlug: string): Promise<CatalogCourse | null> => {
    const [course, categories] = await Promise.all([
      getJson<CatalogCourse>(`/api/v1/courses/${encodeURIComponent(idOrSlug)}`),
      getCategories(),
    ]);
    return course ? withCategory(course, categories) : null;
  },
);

export const getSearchIndex = cache(
  () =>
    getItems<{ id: string; category?: string; modules?: unknown }>(
      "/api/v1/courses/search-index",
    ).catch(() => []), // search falls back to the cards alone
);

function withCategory(
  c: CatalogCourse,
  categories: CatalogCategory[],
): CatalogCourse {
  if (c.category?.slug) return c;
  const cat = categories.find((k) => k.id === c.categoryId);
  return cat ? { ...c, category: cat } : c;
}
