import type { MetadataRoute } from "next";
import { getCategories, getCourses } from "@/lib/catalog";
import { SITE_URL, categoryPath, coursePath } from "@/lib/seo";

/** Rebuilt at most hourly, so new and renamed courses appear on their own. */
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // A failed backend call throws, so Next keeps the last good sitemap
  // instead of publishing one without courses.
  const [courses, categories] = await Promise.all([
    getCourses(),
    getCategories(),
  ]);
  const newest = (list: { updatedAt?: string }[]) =>
    list
      .map((c) => c.updatedAt)
      .filter((d): d is string => !!d)
      .sort()
      .at(-1);
  const at = (d?: string) => (d ? { lastModified: new Date(d) } : {});

  return [
    {
      url: `${SITE_URL}/`,
      changeFrequency: "weekly",
      priority: 1,
      ...at(newest(courses)),
    },
    {
      url: `${SITE_URL}/courses`,
      changeFrequency: "weekly",
      priority: 0.9,
      ...at(newest(courses)),
    },
    ...categories
      .map((k) => ({ k, list: courses.filter((c) => c.categoryId === k.id) }))
      .filter(({ k, list }) => k.slug && list.length > 0)
      .map(({ k, list }) => ({
        url: `${SITE_URL}${categoryPath(k)}`,
        changeFrequency: "weekly" as const,
        priority: 0.85,
        ...at(newest(list)),
      })),
    ...courses.map((c) => ({
      url: `${SITE_URL}${coursePath(c)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      ...at(c.updatedAt),
    })),
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
  ];
}
