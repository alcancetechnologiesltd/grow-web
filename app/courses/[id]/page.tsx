export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import { Metadata } from "next";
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

export async function generateMetadata({
  params,
}: {
  params: { id: string } | Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;

  // Fetch course details for metadata
  const base =
    process.env.NEXT_PUBLIC_API_BASE_URL || process.env.API_BASE_URL || "";
  const coursePath = `/api/v1/courses/${id}`;
  const courseUrl = base
    ? `${base.replace(/\/$/, "")}${coursePath}`
    : coursePath;

  try {
    const headers: Record<string, string> = {};
    if (process.env.API_KEY) headers["X-API-Key"] = process.env.API_KEY;

    const res = await fetch(courseUrl, {
      cache: "no-store",
      headers,
    });

    if (res.ok) {
      const course: CourseDetailData = await res.json();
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
  } catch (e) {
    // Fallback metadata
  }

  return {
    title: "Course Details | Grow Learning Platform",
    description: "Explore our courses and expand your knowledge",
  };
}

export default async function CourseDetailPage({
  params,
}: {
  params: { id: string } | Promise<{ id: string }>;
}) {
  const { id } = await params;

  // Fetch course details from backend API
  const base =
    process.env.NEXT_PUBLIC_API_BASE_URL || process.env.API_BASE_URL || "";
  const coursePath = `/api/v1/courses/${id}`;
  const courseUrl = base
    ? `${base.replace(/\/$/, "")}${coursePath}`
    : coursePath;

  let course: CourseDetailData | null = null;
  let error: string | null = null;

  try {
    const headers: Record<string, string> = {};
    if (process.env.API_KEY) headers["X-API-Key"] = process.env.API_KEY;

    const res = await fetch(courseUrl, {
      cache: "no-store",
      headers,
    });

    if (!res.ok) {
      if (res.status === 404) {
        notFound();
      }
      error = `Failed to load course: ${res.statusText}`;
    } else {
      course = await res.json();
    }
  } catch (e) {
    console.error("Error fetching course:", e);
    error = "An error occurred while loading the course.";
  }

  if (error || !course) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <div className="rounded-lg bg-white p-12 text-center shadow-sm">
            <h2 className="text-2xl font-bold text-gray-900">
              Course Not Available
            </h2>
            <p className="mt-4 text-gray-600">
              {error || "The course you're looking for could not be found."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return <CourseDetailClient course={course} />;
}
