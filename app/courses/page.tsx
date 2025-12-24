export const dynamic = "force-dynamic";

import CoursesClient from "./CoursesClient";

export default async function CoursesPage() {
  const base =
    process.env.NEXT_PUBLIC_API_BASE_URL || process.env.API_BASE_URL || "";

  // Fetch categories
  const categoriesPath = "/api/v1/categories?skip=0&take=50";
  const categoriesUrl = base
    ? `${base.replace(/\/$/, "")}${categoriesPath}`
    : categoriesPath;
  let categories: any[] = [];
  try {
    const headers: Record<string, string> = {};
    if (process.env.API_KEY) headers["X-API-Key"] = process.env.API_KEY;
    const res = await fetch(categoriesUrl, { cache: "no-store", headers });
    if (res.ok) {
      const data = await res.json();
      categories = data?.items ?? [];
    }
  } catch (e) {
    // ignore and fall back to empty
  }

  // Fetch courses (server-side)
  const coursesPath = "/api/v1/courses?skip=0&take=100";
  const coursesUrl = base
    ? `${base.replace(/\/$/, "")}${coursesPath}`
    : coursesPath;
  let courses: any[] = [];
  try {
    const headers: Record<string, string> = {};
    if (process.env.API_KEY) headers["X-API-Key"] = process.env.API_KEY;
    const res = await fetch(coursesUrl, { cache: "no-store", headers });
    if (res.ok) {
      const data = await res.json();
      courses = data?.items ?? [];
    }
  } catch (e) {
    // ignore and fall back to empty
  }

  return <CoursesClient categories={categories} courses={courses} />;
}
