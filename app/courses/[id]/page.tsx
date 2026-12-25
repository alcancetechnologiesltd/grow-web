// The same page for every visitor, rebuilt from the API every few minutes.
// Whether the visitor owns the course (Continue instead of Buy) is looked up
// in the browser by CourseDetailClient.
//
// A backend failure throws (lib/catalog): Next keeps serving the last good
// copy, or answers 5xx on a first build. It never serves a "not available"
// page that search engines would index or drop the course for.
import { notFound, permanentRedirect } from "next/navigation";
import { Metadata } from "next";
import CourseDetailClient from "./CourseDetailClient";
import { CATALOG_REVALIDATE, getCourse, getCourses } from "@/lib/catalog";
import {
  OG_DEFAULTS,
  SITE_URL,
  categoryPath,
  courseJsonLd,
  coursePath,
  jsonLdString,
  metaDescription,
  ogImageUrl,
  organizationJsonLd,
} from "@/lib/seo";

export const revalidate = 300; // = CATALOG_REVALIDATE (must be a literal)

/** Every course page is built on its first visit, then cached. */
export function generateStaticParams() {
  return [];
}

/** Up to this many other courses from the same category are shown. */
const RELATED_MAX = 3;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const course = await getCourse(decodeURIComponent(id));
  if (!course) return { title: "Course not found", robots: { index: false } };

  const description = metaDescription(course.description);
  const path = coursePath(course);
  const images = course.thumbnailUrl
    ? [
        {
          url: ogImageUrl(course.thumbnailUrl),
          width: 1200,
          height: 630,
          alt: course.title,
        },
      ]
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

export default async function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [course, all] = await Promise.all([
    getCourse(decodeURIComponent(id)),
    getCourses(),
  ]);
  if (!course) notFound();

  // One URL per course: /courses/<id> (old links) moves to /courses/<slug>.
  if (course.slug && decodeURIComponent(id) !== course.slug) {
    permanentRedirect(coursePath(course));
  }

  const related = course.categoryId
    ? all
        .filter((c) => c.categoryId === course.categoryId && c.id !== course.id)
        .slice(0, RELATED_MAX)
    : [];

  const crumbs = [
    { name: "Home", item: `${SITE_URL}/` },
    { name: "Courses", item: `${SITE_URL}/courses` },
    ...(course.category?.slug
      ? [
          {
            name: course.category.name,
            item: `${SITE_URL}${categoryPath(course.category)}`,
          },
        ]
      : []),
    { name: course.title, item: `${SITE_URL}${coursePath(course)}` },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      organizationJsonLd(),
      courseJsonLd(course),
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          ...c,
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />
      <CourseDetailClient
        // Never trust a cached isEnrolled: it is looked up per visitor.
        course={{ ...course, isEnrolled: false }}
        related={related.map((c) => ({ ...c, isEnrolled: false }))}
      />
    </>
  );
}

// Keep the literal above in step with lib/catalog.
void (CATALOG_REVALIDATE satisfies 300);
