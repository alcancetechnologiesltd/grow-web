import type { MetadataRoute } from "next";
import { apiKeyHeaders } from "@/lib/backend";
import { SITE_URL, coursePath } from "@/lib/seo";

/** Rebuilt at most hourly, so new and renamed courses appear on their own. */
export const revalidate = 3600;

type ListedCourse = { id: string; slug?: string | null; published?: boolean };

async function publishedCourses(): Promise<ListedCourse[]> {
  const base = (
    process.env.NEXT_PUBLIC_API_BASE_URL || process.env.API_BASE_URL || ""
  ).replace(/\/$/, "");
  try {
    const res = await fetch(`${base}/api/v1/courses?skip=0&take=100`, {
      headers: apiKeyHeaders(),
      next: { revalidate },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { items?: ListedCourse[] };
    return (data.items ?? []).filter((c) => c.published !== false);
  } catch {
    return [];
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const courses = await publishedCourses();
  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/courses`, changeFrequency: "weekly", priority: 0.9 },
    ...courses.map((c) => ({
      url: `${SITE_URL}${coursePath(c)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
