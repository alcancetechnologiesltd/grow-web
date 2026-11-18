// Per visitor: the signed-in user's token is forwarded so an owner's page
// comes back with isEnrolled and shows "Continue" instead of "Buy course".
export const dynamic = "force-dynamic";

import { cache } from "react";
import { cookies } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";
import { Metadata } from "next";
import { backendHeaders } from "@/lib/backend";
import CourseDetailClient from "./CourseDetailClient";
import {
  OG_DEFAULTS,
  SITE_URL,
  courseJsonLd,
  coursePath,
  jsonLdString,
  metaDescription,
  organizationJsonLd,
} from "@/lib/seo";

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
  thumbnailUrl?: string | null;
  priceUsd?: number | null;
  discountedPriceUsd?: number | null;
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
    const description = metaDescription(course.description);
    const path = coursePath(course);
    const images = course.thumbnailUrl
      ? [{ url: course.thumbnailUrl, width: 1280, height: 720, alt: course.title }]
      : OG_DEFAULTS.images;
    return {
      title: course.title,
      description,
      alternates: { canonical: path },
      openGraph: {
        ...OG_DEFAULTS,
        title: course.title,
        description,
        url: path,
        images,
      },
      twitter: {
        card: "summary_large_image",
        title: course.title,
        description,
        images: images.map((i) => i.url),
      },
    };
  }
  if (result.status === "not-found") {
    return { title: "Course not found", robots: { index: false } };
  }
  return { title: "Course", robots: { index: false } };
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

  const { course } = result;
  // One URL per course: /courses/<id> (old links) moves to /courses/<slug>.
  if (course.slug && decodeURIComponent(id) !== course.slug) {
    permanentRedirect(coursePath(course));
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      organizationJsonLd(),
      courseJsonLd(course),
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Courses", item: `${SITE_URL}/courses` },
          { "@type": "ListItem", position: 3, name: course.title, item: `${SITE_URL}${coursePath(course)}` },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />
      <CourseDetailClient course={course} />
    </>
  );
}
