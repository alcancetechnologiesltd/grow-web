// One page per category, e.g. /courses/category/cyber-security, so a search
// for "cyber security course" has a page to find. The same for every
// visitor, rebuilt from the API every few minutes; a backend failure throws
// (lib/catalog) instead of caching an empty page.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, ChevronRight } from "lucide-react";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";
import { getCategories, getCourses, type CatalogCourse } from "@/lib/catalog";
import { coverUrl } from "@/lib/image";
import { coursePriceUsd, priceLabel } from "@/lib/purchases-api";
import {
  OG_DEFAULTS,
  SITE_URL,
  categoryPath,
  coursePath,
  jsonLdString,
  metaDescription,
  organizationJsonLd,
} from "@/lib/seo";

export const revalidate = 300; // lib/catalog CATALOG_REVALIDATE

/** Every category page is built on its first visit, then cached. */
export function generateStaticParams() {
  return [];
}

async function load(slug: string) {
  const [categories, courses] = await Promise.all([
    getCategories(),
    getCourses(),
  ]);
  const category = categories.find((k) => k.slug === slug);
  if (!category) return null;
  const inCategory = courses.filter((c) => c.categoryId === category.id);
  // No page for an empty category: it would be thin content.
  if (inCategory.length === 0) return null;
  const others = categories.filter(
    (k) => k.id !== category.id && courses.some((c) => c.categoryId === k.id),
  );
  return { category, courses: inCategory, others };
}

const titleFor = (name: string) => `${name} courses online`;
const descriptionFor = (name: string, intro?: string | null, n = 0) =>
  metaDescription(
    `${intro ? `${intro} ` : ""}${n} ${name} ${n === 1 ? "course" : "courses"} from Grow with AlcanceNG: pay once, learn at your own pace.`,
  );

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const data = await load(decodeURIComponent(slug));
  if (!data) return { title: "Category not found", robots: { index: false } };
  const { category, courses } = data;
  const title = titleFor(category.name);
  const description = descriptionFor(
    category.name,
    category.description,
    courses.length,
  );
  const path = categoryPath(category);
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { ...OG_DEFAULTS, title, description, url: path },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = await load(decodeURIComponent(slug));
  if (!data) notFound();
  const { category, courses, others } = data;
  const path = categoryPath(category);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      organizationJsonLd(),
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}${path}#page`,
        url: `${SITE_URL}${path}`,
        name: titleFor(category.name),
        ...(category.description ? { description: category.description } : {}),
        mainEntity: {
          "@type": "ItemList",
          itemListElement: courses.map((c, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: `${SITE_URL}${coursePath(c)}`,
            name: c.title,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Courses",
            item: `${SITE_URL}/courses`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: category.name,
            item: `${SITE_URL}${path}`,
          },
        ],
      },
    ],
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }}
      />
      <Header />

      <nav
        aria-label="Breadcrumb"
        className="border-b border-gray-200 bg-white"
      >
        <ol className="container mx-auto flex flex-wrap items-center gap-1 px-4 py-4 text-sm text-gray-600">
          <li>
            <Link href="/courses" className="hover:text-[#D84315]">
              Courses
            </Link>
          </li>
          <li className="flex items-center gap-1">
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
            <span aria-current="page" className="text-gray-900">
              {category.name}
            </span>
          </li>
        </ol>
      </nav>

      <main className="container mx-auto px-4 py-8">
        <header className="max-w-3xl">
          <h1 className="text-3xl font-bold text-gray-900">
            {titleFor(category.name)}
          </h1>
          {category.description && (
            <p className="mt-3 text-lg leading-relaxed text-gray-700">
              {category.description}
            </p>
          )}
          <p className="mt-2 text-sm text-gray-600">
            {courses.length} {courses.length === 1 ? "course" : "courses"} · pay
            once per course · lifetime access
          </p>
        </header>

        <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((c, i) => (
            <li key={c.id}>
              <CategoryCourseCard course={c} eager={i < 3} />
            </li>
          ))}
        </ul>

        {others.length > 0 && (
          <nav
            aria-labelledby="other-categories"
            className="mt-12 border-t border-gray-200 pt-8"
          >
            <h2
              id="other-categories"
              className="text-lg font-bold text-gray-900"
            >
              Other categories
            </h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {others.map((k) => (
                <li key={k.id}>
                  <Link
                    href={categoryPath(k)}
                    className="inline-flex min-h-11 items-center rounded-full border border-gray-300 bg-white px-4 text-sm text-gray-700 hover:border-[#D84315] hover:text-[#D84315]"
                  >
                    {k.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/courses"
                  className="inline-flex min-h-11 items-center rounded-full bg-[#D84315] px-4 text-sm font-semibold text-white hover:bg-[#BF360C]"
                >
                  All courses
                </Link>
              </li>
            </ul>
          </nav>
        )}
      </main>

      <Footer />
    </div>
  );
}

/** A course in the list: cover, title, summary, size and price; links to the course page. */
function CategoryCourseCard({
  course,
  eager,
}: {
  course: CatalogCourse;
  eager: boolean;
}) {
  const price = coursePriceUsd(course);
  return (
    <Link
      href={coursePath(course)}
      className="group flex h-full flex-col overflow-hidden rounded-lg bg-white shadow-sm transition-shadow hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#D84315]"
    >
      <div className="relative aspect-video overflow-hidden bg-linear-to-br from-[#D84315] to-[#FF6F3C]">
        {course.thumbnailUrl ? (
          <img
            src={coverUrl(course.thumbnailUrl, 640)}
            alt=""
            loading={eager ? "eager" : "lazy"}
            decoding="async"
            width={640}
            height={360}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <BookOpen className="h-12 w-12 text-white/40" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h2 className="line-clamp-2 text-base font-bold text-gray-900 group-hover:text-[#D84315]">
          {course.title}
        </h2>
        <p className="mt-2 line-clamp-3 text-sm text-gray-600">
          {metaDescription(course.description, 180)}
        </p>
        <div className="grow" />
        <p className="mt-3 text-xs text-gray-500">
          {course.moduleCount ?? 0} modules · {course.lessonCount ?? 0} lessons
        </p>
        <p className="mt-1 text-lg font-bold text-gray-900">
          {price === null ? "Coming soon" : priceLabel(course)}
        </p>
      </div>
    </Link>
  );
}
