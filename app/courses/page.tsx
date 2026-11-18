// Per visitor: the signed-in user's token is forwarded so owned courses come
// back with isEnrolled and the cards show "Continue".
export const dynamic = "force-dynamic";

import { Suspense } from "react";
import { cookies } from "next/headers";
import CoursesClient from "./CoursesClient";
import type { Metadata } from "next";
import { backendHeaders } from "@/lib/backend";
import { OG_DEFAULTS } from "@/lib/seo";
import type { SearchOutline } from "@/lib/course-search";

const DESCRIPTION =
  "Browse Grow with AlcanceNG courses in AI automation, prompt engineering, data analysis with Power BI, web development and digital marketing. Pay once per course and learn at your own pace.";

// Filtered views (?category=, ?q=) all point search engines at /courses.
export const metadata: Metadata = {
  title: "Online courses in AI, data, web development and marketing",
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
  const base = (
    process.env.NEXT_PUBLIC_API_BASE_URL || process.env.API_BASE_URL || ""
  ).replace(/\/$/, "");

  const token = (await cookies()).get("accessToken")?.value;
  const publicHeaders = await backendHeaders();
  const userHeaders = token
    ? { ...publicHeaders, Authorization: `Bearer ${token}` }
    : publicHeaders;

  const getItems = async (path: string): Promise<any[]> => {
    try {
      let res = await fetch(`${base}${path}`, {
        cache: "no-store",
        headers: userHeaders,
      });
      // An expired token must not empty the catalogue: retry signed out.
      if (token && (res.status === 401 || res.status === 403)) {
        res = await fetch(`${base}${path}`, {
          cache: "no-store",
          headers: publicHeaders,
        });
      }
      if (!res.ok) return [];
      const data = await res.json();
      return data?.items ?? [];
    } catch {
      return [];
    }
  };

  const [categories, courses, index] = await Promise.all([
    getItems("/api/v1/categories?skip=0&take=50"),
    getItems("/api/v1/courses?skip=0&take=100"),
    // Outline titles for search; without them search uses the cards alone.
    getItems("/api/v1/courses/search-index"),
  ]);
  const outlines: Record<string, SearchOutline> = Object.fromEntries(
    index.map((i: any) => [i.id, { category: i.category, modules: i.modules }]),
  );

  // CoursesClient reads useSearchParams (?q=, ?category=).
  return (
    <Suspense>
      <CoursesClient
        categories={categories}
        courses={courses}
        outlines={outlines}
      />
    </Suspense>
  );
}
