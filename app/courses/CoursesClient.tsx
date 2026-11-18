"use client";
import { coursePath } from "@/lib/seo";
import {
  trackSearch,
  trackSelectItem,
  trackViewItemList,
  type AnalyticsCourse,
} from "../analytics/eventTracking";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../contexts/AuthContext";
import { coverUrl } from "../../lib/image";
import Header from "../components/Header";
import BuyCourseLink from "../components/BuyCourseLink";
import { Search, Filter, BookOpen, Clock, TrendingUp } from "lucide-react";
import { lmsCourseUrl } from "../../lib/lms";
import {
  coursePriceUsd,
  formatUsd,
  priceLabel,
} from "../../lib/purchases-api";

type Category = {
  id: string;
  name: string;
  slug?: string;
};

type Course = {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number | string;
  published: boolean;
  tutorId?: string;
  tutorName?: string;
  discountedPrice?: number | string;
  isDiscountActive?: boolean;
  priceUsd?: number | null;
  discountedPriceUsd?: number | null;
  categoryId?: string;
  category?: Category;
  thumbnailUrl?: string | null;
  lessonCount?: number;
  moduleCount?: number;
  rating?: number;
  reviewCount?: number;
  enrollmentCount?: number;
  isEnrolled?: boolean;
};

type Props = {
  categories: Category[];
  courses: Course[];
};

/** Course ids from /api/enrolments/my-enrolments, whatever its shape. */
function enrolledCourseIds(data: unknown): Set<string> {
  const d = data as Record<string, unknown> | unknown[] | null;
  const list: unknown[] = Array.isArray(d)
    ? d
    : (["data", "enrolments", "items"]
        .map((k) => (d as Record<string, unknown>)?.[k])
        .find(Array.isArray) as unknown[] | undefined) ?? [];
  const ids = new Set<string>();
  for (const e of list as Array<Record<string, any>>) {
    const id = e?.course?.id ?? e?.courseId ?? e?.course_id;
    if (id) ids.add(String(id));
  }
  return ids;
}

export default function CoursesClient({ categories, courses }: Props) {
  const { token, authReady } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  // Ids of courses the signed-in user owns (null until known).
  const [enrolledIds, setEnrolledIds] = useState<Set<string> | null>(null);

  // The header search sends visitors here with ?q=...
  useEffect(() => {
    setSearchTerm(searchParams?.get("q") ?? "");
  }, [searchParams]);

  // Initialize selected category from the `category` query param (id or slug)
  useEffect(() => {
    const param = searchParams?.get("category");
    if (!param) {
      setSelectedCategory("all");
      return;
    }

    if (param === "all") {
      setSelectedCategory("all");
      return;
    }

    // If param matches an id, use it; otherwise try matching by slug
    const byId = categories.find((c) => c.id === param);
    if (byId) {
      setSelectedCategory(byId.id);
      return;
    }

    const bySlug = categories.find((c) => c.slug === param);
    if (bySlug) {
      setSelectedCategory(bySlug.id);
      return;
    }

    // Fallback: use param as-is
    setSelectedCategory(param);
  }, [searchParams, categories]);

  // The server list is the catalogue; it is never replaced here. When the
  // visitor is signed in, fetch just their enrolments and mark those courses
  // (the server may already have, when it had their cookie). On any error the
  // server list stands as it is.
  useEffect(() => {
    if (!authReady || !token) {
      setEnrolledIds(null);
      return;
    }
    let cancelled = false;
    fetch("/api/enrolments/my-enrolments", {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        setEnrolledIds(enrolledCourseIds(data));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [authReady, token]);

  const clientCourses = useMemo(
    () =>
      enrolledIds
        ? courses.map((c) =>
            enrolledIds.has(c.id) && !c.isEnrolled
              ? { ...c, isEnrolled: true }
              : c,
          )
        : courses,
    [courses, enrolledIds],
  );

  // Filter and search courses
  const filteredCourses = useMemo(() => {
    let filtered = clientCourses.filter((course) => course.published);

    // Filter by category
    if (selectedCategory !== "all") {
      filtered = filtered.filter(
        (course) => course.categoryId === selectedCategory
      );
    }

    // Filter by search term
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (course) =>
          course.title.toLowerCase().includes(search) ||
          course.description?.toLowerCase().includes(search) ||
          course.tutorName?.toLowerCase().includes(search)
      );
    }

    return filtered;
  }, [clientCourses, selectedCategory, searchTerm]);

  // Analytics: the list shown (once it settles) and what was searched for.
  const listName =
    selectedCategory === "all"
      ? "All courses"
      : `Category: ${categories.find((c) => c.id === selectedCategory)?.name ?? selectedCategory}`;
  const asItem = (c: Course): AnalyticsCourse => ({
    id: c.id,
    title: c.title,
    category:
      categories.find((k) => k.id === c.categoryId) ?? c.category ?? null,
    price: coursePriceUsd(c),
    listPrice: c.priceUsd ?? null,
  });
  useEffect(() => {
    const t = setTimeout(() => {
      trackViewItemList(filteredCourses.map(asItem), listName);
      const term = searchTerm.trim();
      if (term) trackSearch(term, filteredCourses.length);
    }, 1200);
    return () => clearTimeout(t);
    // Re-sent only when the visible list changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filteredCourses, listName]);

  // One-time price in USD (paid in naira at checkout).
  const formatPrice = (course: Course): string => priceLabel(course);
  const getOriginalPrice = (course: Course): string | null => {
    const usd = coursePriceUsd(course);
    return usd !== null && course.priceUsd != null && usd < course.priceUsd
      ? formatUsd(course.priceUsd)
      : null;
  };
  const buyLabel = (course: Course): string => {
    const usd = coursePriceUsd(course);
    return usd === null ? "Coming soon" : usd === 0 ? "Start free" : "Buy course";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
            Explore Our Courses
          </h1>
          <p className="mt-2 text-lg text-gray-600">
            Discover practical AI skills to boost your career and business
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          {/* Sidebar Filters */}
          <aside className="mb-8 lg:col-span-1 lg:mb-0">
            <div className="rounded-lg bg-white p-6 shadow-sm">
              <div className="mb-6">
                <h2 className="mb-4 flex items-center text-lg font-semibold text-gray-900">
                  <Filter className="mr-2 h-5 w-5" aria-hidden="true" />
                  Filters
                </h2>

                {/* Search Input */}
                <div className="relative mb-6">
                  <label htmlFor="search" className="sr-only">
                    Search courses
                  </label>
                  <Search
                    className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                    aria-hidden="true"
                  />
                  <input
                    type="text"
                    id="search"
                    placeholder="Search courses..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-4 focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]"
                  />
                </div>

                {/* Category Filter */}
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-gray-700">
                    Categories
                  </h3>
                  <div className="space-y-2">
                    <Link
                      href="/courses"
                      scroll={false}
                      aria-current={selectedCategory === "all" ? "page" : undefined}
                      className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                        selectedCategory === "all"
                          ? "bg-[#D84315] text-white"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      All Courses (
                      {clientCourses.filter((c) => c.published).length})
                    </Link>
                    {categories.map((category) => {
                      const count = clientCourses.filter(
                        (c) => c.published && c.categoryId === category.id
                      ).length;
                      const active = selectedCategory === category.id;
                      return (
                        <Link
                          key={category.id}
                          href={`/courses?category=${encodeURIComponent(category.id)}`}
                          scroll={false}
                          aria-current={active ? "page" : undefined}
                          className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                            active
                              ? "bg-[#D84315] text-white"
                              : "text-gray-700 hover:bg-gray-100"
                          }`}
                        >
                          {category.name} ({count})
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Courses Grid */}
          <main className="lg:col-span-3">
            {/* Results Count */}
            <div className="mb-6 flex items-center justify-between">
              <p className="text-sm text-gray-600">
                Showing{" "}
                <span className="font-semibold">{filteredCourses.length}</span>{" "}
                {filteredCourses.length === 1 ? "course" : "courses"}
              </p>
            </div>

            {/* Courses Grid */}
            {filteredCourses.length === 0 ? (
              <div className="rounded-lg bg-white p-12 text-center shadow-sm">
                <BookOpen
                  className="mx-auto h-12 w-12 text-gray-400"
                  aria-hidden="true"
                />
                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                  No courses found
                </h3>
                <p className="mt-2 text-gray-600">
                  Try adjusting your search or filter criteria
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredCourses.map((course, index) => {
                  const categoryName =
                    categories.find((c) => c.id === course.categoryId)?.name ||
                    course.category?.name ||
                    "Uncategorized";

                  const href = course.isEnrolled
                    ? lmsCourseUrl(course.id)
                    : coursePath(course);

                  return (
                    <article
                      key={course.id}
                      className="group relative flex flex-col overflow-hidden rounded-lg bg-white shadow-sm transition-all focus-within:ring-2 focus-within:ring-[#D84315] hover:shadow-md"
                    >
                      {/* Course cover (gradient placeholder when none is set) */}
                      {/* Course cover: 16:9 like the cover art, so its text isn't cropped. */}
                      <div className="relative aspect-video overflow-hidden bg-linear-to-br from-[#D84315] to-[#FF6F3C]">
                        {course.thumbnailUrl ? (
                          <img
                            src={coverUrl(course.thumbnailUrl, 640)}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            width={640}
                            height={360}
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full flex-col justify-between p-6">
                            <span className="inline-block self-start rounded bg-white/20 px-2 py-1 text-xs font-semibold text-white">
                              {categoryName}
                            </span>
                            <BookOpen
                              className="h-12 w-12 text-white/30"
                              aria-hidden="true"
                            />
                          </div>
                        )}
                      </div>

                      {/* Course Content */}
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="mb-2 text-lg font-bold text-gray-900 group-hover:text-[#D84315]">
                          {/* The whole card opens the course; the buy link sits above it. */}
                          <a
                            href={href}
                            onClick={(e) => {
                              trackSelectItem(asItem(course), listName, index);
                              if (course.isEnrolled) return; // LMS is another site
                              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                              e.preventDefault();
                              router.push(href);
                            }}
                            className="after:absolute after:inset-0 focus:outline-none"
                          >
                            {course.title}
                          </a>
                        </h3>
                        <p className="mb-4 line-clamp-2 text-sm text-gray-600">
                          {course.description}
                        </p>

                        {/* Course Meta */}
                        <div className="mb-4 flex items-center gap-4 text-xs text-gray-500">
                          {course.tutorName && (
                            <span className="flex items-center">
                              <BookOpen
                                className="mr-1 h-3 w-3"
                                aria-hidden="true"
                              />
                              {course.tutorName}
                            </span>
                          )}
                          {(course.lessonCount ?? 0) > 0 && (
                            <span className="flex items-center">
                              <Clock
                                className="mr-1 h-3 w-3"
                                aria-hidden="true"
                              />
                              {course.lessonCount}{" "}
                              {course.lessonCount === 1 ? "lesson" : "lessons"}
                            </span>
                          )}
                        </div>

                        {(course.enrollmentCount ?? 0) > 0 && (
                          <div className="mb-4 flex items-center text-xs text-gray-600">
                            <TrendingUp
                              className="mr-1 h-3 w-3"
                              aria-hidden="true"
                            />
                            {course.enrollmentCount!.toLocaleString()} enrolled
                          </div>
                        )}

                        {/* Price */}
                        <div className="mt-auto flex items-center justify-between border-t border-gray-200 pt-4">
                          <div>
                            <span className="text-xl font-bold text-gray-900">
                              {formatPrice(course)}
                            </span>
                            {getOriginalPrice(course) && (
                              <span className="ml-2 text-sm text-gray-500 line-through">
                                {getOriginalPrice(course)}
                              </span>
                            )}
                          </div>
                          {course.isEnrolled ? (
                            <a
                              href={lmsCourseUrl(course.id)}
                              className="relative z-10 rounded bg-gray-700 px-3 py-1 text-sm font-semibold text-white hover:opacity-95"
                              aria-label={`Continue ${course.title}`}
                            >
                              Continue
                            </a>
                          ) : coursePriceUsd(course) === null ? (
                            <span className="relative z-10 text-sm font-medium text-gray-500">
                              Coming soon
                            </span>
                          ) : (
                            <BuyCourseLink
                              courseId={course.id}
                              ariaLabel={`${buyLabel(course)}: ${course.title}`}
                              className="relative z-10 rounded bg-[#D84315] px-3 py-1 text-sm font-semibold text-white hover:bg-[#BF360C]"
                            >
                              {buyLabel(course)}
                            </BuyCourseLink>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </main>
        </div>
      </div>

    </div>
  );
}
