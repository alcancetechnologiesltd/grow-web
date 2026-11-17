// Per visitor: the signed-in user's token is forwarded so owned courses come
// back with isEnrolled and the cards show "Continue".
export const dynamic = "force-dynamic";

import { Suspense } from "react";
import { cookies } from "next/headers";
import CoursesClient from "./CoursesClient";
import { backendHeaders } from "@/lib/backend";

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

  const [categories, courses] = await Promise.all([
    getItems("/api/v1/categories?skip=0&take=50"),
    getItems("/api/v1/courses?skip=0&take=100"),
  ]);

  // CoursesClient reads useSearchParams (?q=, ?category=).
  return (
    <Suspense>
      <CoursesClient categories={categories} courses={courses} />
    </Suspense>
  );
}
