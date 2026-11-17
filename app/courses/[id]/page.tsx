// Per visitor: the signed-in user's token is forwarded so an owner's page
// comes back with isEnrolled and shows "Continue" instead of "Buy course".
export const dynamic = "force-dynamic";

import { cache } from "react";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { Metadata } from "next";
import { backendHeaders } from "@/lib/backend";
import CourseDetailClient from "./CourseDetailClient";

type CourseContent = {
  id?: string;
  title: string;
  text?: string;
  contentType: string;
  mediaUrl?: string;
  order: number;
};

type CourseDetailData = {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  published: boolean;
  tutorId: string;
  tutorName: string;
  discountedPrice?: number;
  isDiscountActive?: boolean;
  categoryId?: string;
  category?: {
    id: string;
    name: string;
    slug?: string;
  };
  contents?: CourseContent[];
};

type CourseResult =
  | { status: "ok"; course: CourseDetailData }
  | { status: "not-found" }
  | { status: "error"; message: string };

/**
 * The course as the current visitor sees it. Wrapped in React cache() so
 * generateMetadata and the page share one request.
 */
const getCourse = cache(async (id: string): Promise<CourseResult> => {
  const base = (
    process.env.NEXT_PUBLIC_API_BASE_URL || process.env.API_BASE_URL || ""
  ).replace(/\/$/, "");
  const url = `${base}/api/v1/courses/${encodeURIComponent(id)}`;
  try {
    const token = (await cookies()).get("accessToken")?.value;
    const publicHeaders = await backendHeaders();
    let res = await fetch(url, {
      cache: "no-store",
      headers: token
        ? { ...publicHeaders, Authorization: `Bearer ${token}` }
        : publicHeaders,
    });
    // An expired token must not hide the page: retry signed out.
    if (token && (res.status === 401 || res.status === 403)) {
      res = await fetch(url, { cache: "no-store", headers: publicHeaders });
    }
    if (res.status === 404) return { status: "not-found" };
    if (!res.ok) {
      return {
        status: "error",
        message: `Failed to load course: ${res.statusText}`,
      };
    }
    return { status: "ok", course: (await res.json()) as CourseDetailData };
  } catch (e) {
    console.error("Error fetching course:", e);
    return {
      status: "error",
      message: "An error occurred while loading the course.",
    };
  }
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const result = await getCourse(id);
  if (result.status === "ok") {
    const { course } = result;
    return {
      title: `${course.title} | Grow Learning Platform`,
      description: course.description,
      openGraph: {
        title: course.title,
        description: course.description,
        type: "website",
      },
    };
  }
  return {
    title: "Course Details | Grow Learning Platform",
    description: "Explore our courses and expand your knowledge",
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await getCourse(id);
  if (result.status === "not-found") notFound();

  if (result.status !== "ok") {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <div className="rounded-lg bg-white p-12 text-center shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900">
              Course Not Available
            </h2>
            <p className="mt-4 text-gray-600">{result.message}</p>
          </div>
        </div>
      </div>
    );
  }

  return <CourseDetailClient course={result.course} />;
}
