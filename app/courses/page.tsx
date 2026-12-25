// Rendered per request (CoursesClient reads ?q= and ?category=, and a cached
// page would leave the course grid out of the HTML), but the API data behind
// it is cached for a few minutes (lib/catalog), so pages don't wait on the
// backend. Owned courses ("Continue") are marked in the browser by
// CoursesClient. A backend failure throws, so an outage never serves an
// empty catalogue.
import { Suspense } from "react";
import CoursesClient from "./CoursesClient";
import type { Metadata } from "next";
import { OG_DEFAULTS } from "@/lib/seo";
import { getCategories, getCourses, getSearchIndex } from "@/lib/catalog";
import type { SearchOutline } from "@/lib/course-search";

export const dynamic = "force-dynamic";

const DESCRIPTION =
  "Browse Grow with AlcanceNG courses in AI engineering, Python programming, cyber security, DevOps, data analysis, web development and digital marketing. Pay once per course and learn at your own pace.";

// Filtered views (?category=, ?q=) all point search engines at /courses.
export const metadata: Metadata = {
  title: "Online courses in AI, programming, cyber security and DevOps",
  description: DESCRIPTION,
  alternates: { canonical: "/courses" },
  openGraph: {
    ...OG_DEFAULTS,
    title: "Courses | Grow with AlcanceNG",
    description: DESCRIPTION,
    url: "/courses",
  },
};

export default async function CoursesPage() {
  const [categories, courses, index] = await Promise.all([
    getCategories(),
    getCourses(),
    // Outline titles for search; without them search uses the cards alone.
    getSearchIndex(),
  ]);
  const outlines: Record<string, SearchOutline> = Object.fromEntries(
    index.map((i: any) => [i.id, { category: i.category, modules: i.modules }]),
  );

  // CoursesClient reads useSearchParams (?q=, ?category=).
  return (
    <Suspense>
      <CoursesClient
        categories={categories}
        // Never trust a cached isEnrolled: it is looked up per visitor.
        courses={courses.map((c) => ({ ...c, isEnrolled: false }))}
        outlines={outlines}
      />
    </Suspense>
  );
}
