"use client";
import Link from "next/link";
import { categoryPath, coursePath } from "@/lib/seo";
import {
  trackSearch,
  trackSelectItem,
  trackViewItemList,
  type AnalyticsCourse,
} from "../analytics/eventTracking";

import { useState, useMemo, useEffect, useRef } from "react";
import {
  POPULAR_SEARCHES,
  logSearch,
  searchCourses,
  type SearchOutline,
} from "@/lib/course-search";
import { SEARCH_EVENT } from "../components/HeaderSearch";
import { useRouter, useSearchParams } from "next/navigation";
import { useOwnedCourseIds } from "@/lib/owned-courses";
import { coverUrl } from "../../lib/image";
import Header from "../components/Header";
import Footer from "../components/Footer";
import BuyCourseLink from "../components/BuyCourseLink";
import { Search, Filter, BookOpen, Clock, TrendingUp, X } from "lucide-react";
import { lmsCourseUrl } from "../../lib/lms";
import { coursePriceUsd, formatUsd, priceLabel } from "../../lib/purchases-api";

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
  category?: Category | null;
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
  /** Category and module/lesson titles per course id, for search. */
  outlines?: Record<string, SearchOutline>;
};

export default function CoursesClient({
  categories,
  courses,
  outlines,
}: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlQuery = searchParams?.get("q") ?? "";
  const [searchTerm, setSearchTerm] = useState(urlQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  // Ids of courses the signed-in user owns (null until known).
  const enrolledIds = useOwnedCourseIds();

  // ?q= is the search: set by the header search, links, Back/Forward, and
  // by this page's own box (written back after a pause in typing, so
  // results can be shared and survive a reload).
  const writtenQuery = useRef(urlQuery);
  useEffect(() => {
    if (urlQuery === writtenQuery.current) return;
    writtenQuery.current = urlQuery;
    setSearchTerm(urlQuery);
  }, [urlQuery]);
  useEffect(() => {
    const q = searchTerm.trim();
    if (q === writtenQuery.current) return;
    const t = setTimeout(() => {
      writtenQuery.current = q;
      const params = new URLSearchParams(window.location.search);
      if (q) params.set("q", q);
      else params.delete("q");
      const qs = params.toString();
      // The native history API updates the address (and useSearchParams)
      // without a server render, so results never wait on the network.
      window.history.replaceState(null, "", qs ? `/courses?${qs}` : "/courses");
      window.dispatchEvent(new CustomEvent(SEARCH_EVENT, { detail: q }));
    }, 400);
    return () => clearTimeout(t);
  }, [searchTerm]);

  /** A category link that keeps the current search. */
  const categoryHref = (id: string | null) => {
    const params = new URLSearchParams();
    if (id) params.set("category", id);
    const q = searchTerm.trim();
    if (q) params.set("q", q);
    const qs = params.toString();
    return qs ? `/courses?${qs}` : "/courses";
  };

  /**
   * Choosing a category filters at once and adds a history entry (so Back
   * restores the previous filter), with no server round trip. Category
   * links stay real links: crawlable, shareable, and a modified click
   * still opens a new tab.
   */
  const selectCategory = (
    e: React.MouseEvent<HTMLAnchorElement>,
    id: string | null,
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)
      return;
    e.preventDefault();
    const next = id ?? "all";
    if (next === selectedCategory) return;
    setSelectedCategory(next);
    writtenQuery.current = searchTerm.trim();
    window.history.pushState(null, "", categoryHref(id));
  };

  // Keep the active chip in view in the mobile row (scrolls the row only,
  // never the page). Hidden at lg and up, where the row has no width.
  const chipRow = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = chipRow.current;
    if (!row || row.clientWidth === 0) return;
    const chip = row.querySelector<HTMLElement>('[aria-current="page"]');
    if (!chip) return;
    const left = chip.offsetLeft - (row.clientWidth - chip.offsetWidth) / 2;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    row.scrollTo({
      left: Math.max(0, left),
      behavior: reduce ? "auto" : "smooth",
    });
  }, [selectedCategory]);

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

  // The server list is the catalogue (cached, the same for everyone); it is
  // never replaced here. The visitor's own courses are marked from their
  // enrolments; on any error the server list stands as it is.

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

  // Search across every published course (best match first), then the
  // category filter. The category counts follow the search.
  const term = searchTerm.trim();
  const searchResults = useMemo(() => {
    const published = clientCourses
      .filter((course) => course.published)
      .map((c) => ({
        ...c,
        category: categories.find((k) => k.id === c.categoryId) ?? c.category,
      }));
    return searchCourses(published, term, outlines);
  }, [clientCourses, categories, outlines, term]);
  const coversById = useMemo(
    () => new Map(searchResults.map((r) => [r.course.id, r.covers])),
    [searchResults],
  );
  const matched = useMemo(
    () => searchResults.map((r) => r.course),
    [searchResults],
  );
  const filteredCourses = useMemo(
    () =>
      selectedCategory === "all"
        ? matched
        : matched.filter((course) => course.categoryId === selectedCategory),
    [matched, selectedCategory],
  );
  const clearSearch = () => setSearchTerm("");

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
      if (term) {
        trackSearch(term, filteredCourses.length);
        logSearch(term, filteredCourses.length);
      }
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
    return usd === null
      ? "Coming soon"
      : usd === 0
        ? "Start free"
        : "Buy course";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-8 lg:px-8">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-4xl">
            Explore Our Courses
          </h1>
          <p className="mt-2 hidden text-lg text-gray-600 sm:block">
            Discover practical AI skills to boost your career and business
          </p>
        </div>
      </div>

      {/* Phones and tablets: search and one scrollable row of category
          chips, kept under the sticky header (h-18) while scrolling. */}
      <div className="sticky top-18 z-40 border-b border-gray-200 bg-white/95 backdrop-blur-sm lg:hidden">
        <div className="mx-auto max-w-7xl px-4 pt-3 sm:px-6">
          <div className="relative">
            <label htmlFor="search-mobile" className="sr-only">
              Search courses
            </label>
            <Search
              className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500"
              aria-hidden="true"
            />
            <input
              type="search"
              id="search-mobile"
              placeholder="Search courses, skills or tools"
              autoComplete="off"
              enterKeyHint="search"
              maxLength={200}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape" && searchTerm) {
                  e.preventDefault();
                  clearSearch();
                }
                if (e.key === "Enter") e.currentTarget.blur();
              }}
              className="h-11 w-full rounded-full border border-gray-300 bg-white pl-10 pr-11 text-base focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315] [&::-webkit-search-cancel-button]:hidden"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={clearSearch}
                aria-label="Clear search"
                className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#D84315]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
        <nav aria-label="Course categories">
          <div
            ref={chipRow}
            className="relative flex snap-x snap-proximity scroll-px-4 gap-2 overflow-x-auto px-4 py-3 [scrollbar-width:none] sm:px-6 [&::-webkit-scrollbar]:hidden"
          >
            {[{ id: null as string | null, name: "All", count: matched.length }]
              .concat(
                categories.map((c) => ({
                  id: c.id,
                  name: c.name,
                  count: matched.filter((m) => m.categoryId === c.id).length,
                })),
              )
              .map((chip) => {
                const active = selectedCategory === (chip.id ?? "all");
                return (
                  <a
                    key={chip.id ?? "all"}
                    href={categoryHref(chip.id)}
                    onClick={(e) => selectCategory(e, chip.id)}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-11 shrink-0 snap-start items-center gap-1.5 whitespace-nowrap rounded-full border px-4 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D84315] focus-visible:ring-offset-2 ${
                      active
                        ? "border-[#D84315] bg-[#D84315] text-white"
                        : "border-gray-300 bg-white text-gray-700 hover:border-[#D84315] hover:text-[#D84315]"
                    }`}
                  >
                    {chip.name}
                    <span
                      className={`text-xs ${active ? "text-white/85" : "text-gray-500"}`}
                    >
                      ({chip.count})
                    </span>
                  </a>
                );
              })}
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-8 lg:px-8">
        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          {/* Sidebar Filters (desktop) */}
          <aside className="hidden lg:col-span-1 lg:block">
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
                    className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    id="search"
                    placeholder="Search courses, skills or tools"
                    autoComplete="off"
                    enterKeyHint="search"
                    maxLength={200}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape" && searchTerm) {
                        e.preventDefault();
                        clearSearch();
                      }
                    }}
                    className="w-full rounded-lg border border-gray-300 py-2 pl-10 pr-9 focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315] [&::-webkit-search-cancel-button]:hidden"
                  />
                  {searchTerm && (
                    <button
                      type="button"
                      onClick={clearSearch}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#D84315]"
                    >
                      <X className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Category Filter */}
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-gray-700">
                    Categories
                  </h3>
                  <div className="space-y-2">
                    <a
                      href={categoryHref(null)}
                      onClick={(e) => selectCategory(e, null)}
                      aria-current={
                        selectedCategory === "all" ? "page" : undefined
                      }
                      className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                        selectedCategory === "all"
                          ? "bg-[#D84315] text-white"
                          : "text-gray-700 hover:bg-gray-100"
                      }`}
                    >
                      All Courses ({matched.length})
                    </a>
                    {categories.map((category) => {
                      const count = matched.filter(
                        (c) => c.categoryId === category.id,
                      ).length;
                      const active = selectedCategory === category.id;
                      return (
                        <a
                          key={category.id}
                          href={categoryHref(category.id)}
                          onClick={(e) => selectCategory(e, category.id)}
                          aria-current={active ? "page" : undefined}
                          className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                            active
                              ? "bg-[#D84315] text-white"
                              : "text-gray-700 hover:bg-gray-100"
                          }`}
                        >
                          {category.name} ({count})
                        </a>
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
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 sm:mb-6">
              <p className="text-sm text-gray-600" aria-live="polite">
                {term ? (
                  <>
                    <span className="font-semibold">
                      {filteredCourses.length}
                    </span>{" "}
                    {filteredCourses.length === 1
                      ? "course matches"
                      : "courses match"}{" "}
                    <span className="font-semibold text-gray-900">
                      “{term}”
                    </span>
                  </>
                ) : (
                  <>
                    Showing{" "}
                    <span className="font-semibold">
                      {filteredCourses.length}
                    </span>{" "}
                    {filteredCourses.length === 1 ? "course" : "courses"}
                  </>
                )}
              </p>
              {term && (
                <button
                  type="button"
                  onClick={clearSearch}
                  className="inline-flex items-center gap-1 rounded text-sm font-medium text-[#D84315] hover:underline focus:outline-none focus:ring-2 focus:ring-[#D84315]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  Clear search
                </button>
              )}
            </div>

            {/* Courses Grid */}
            {filteredCourses.length === 0 ? (
              <div className="rounded-lg bg-white p-12 text-center shadow-sm">
                <BookOpen
                  className="mx-auto h-12 w-12 text-gray-400"
                  aria-hidden="true"
                />
                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                  {term ? `No courses match “${term}”` : "No courses found"}
                </h3>
                {term && selectedCategory !== "all" && matched.length > 0 ? (
                  <p className="mt-2 text-gray-600">
                    {matched.length}{" "}
                    {matched.length === 1 ? "course matches" : "courses match"}{" "}
                    in other categories.{" "}
                    <a
                      href={categoryHref(null)}
                      onClick={(e) => selectCategory(e, null)}
                      className="font-medium text-[#D84315] hover:underline"
                    >
                      Search all categories
                    </a>
                  </p>
                ) : (
                  <p className="mt-2 text-gray-600">
                    {term
                      ? "Check the spelling, use fewer words, or try one of these:"
                      : "Try a different category."}
                  </p>
                )}
                {term && (
                  <div className="mt-5 flex flex-wrap justify-center gap-2">
                    {POPULAR_SEARCHES.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setSearchTerm(p)}
                        className="rounded-full border border-gray-300 px-3 py-1 text-sm text-gray-700 hover:border-[#D84315] hover:text-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]"
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={clearSearch}
                      className="rounded-full bg-[#D84315] px-3 py-1 text-sm font-semibold text-white hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2"
                    >
                      Show all courses
                    </button>
                  </div>
                )}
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
                              if (
                                e.metaKey ||
                                e.ctrlKey ||
                                e.shiftKey ||
                                e.button !== 0
                              )
                                return;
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
                        {(coversById.get(course.id)?.length ?? 0) > 0 && (
                          <p className="-mt-2 mb-4 line-clamp-2 text-xs text-gray-700">
                            <span className="font-semibold text-[#D84315]">
                              Covers:{" "}
                            </span>
                            {coversById.get(course.id)!.join(" · ")}
                          </p>
                        )}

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
                              className="relative z-10 inline-flex min-h-11 items-center rounded bg-gray-700 px-4 text-sm font-semibold text-white hover:opacity-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-700 focus-visible:ring-offset-2 lg:min-h-9 lg:px-3"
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
                              className="relative z-10 inline-flex min-h-11 items-center rounded bg-[#D84315] px-4 text-sm font-semibold text-white hover:bg-[#BF360C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D84315] focus-visible:ring-offset-2 lg:min-h-9 lg:px-3"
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

        {/* A plain link to each category's own page, for visitors and search
            engines (the chips above filter this page instead). */}
        <nav
          aria-labelledby="category-pages-heading"
          className="mt-12 border-t border-gray-200 pt-8"
        >
          <h2
            id="category-pages-heading"
            className="text-lg font-bold text-gray-900"
          >
            Browse courses by category
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2">
            {categories
              .filter(
                (k) => k.slug && courses.some((c) => c.categoryId === k.id),
              )
              .map((k) => (
                <li key={k.id}>
                  <Link
                    href={categoryPath({ slug: k.slug! })}
                    className="inline-flex min-h-11 items-center rounded-full border border-gray-300 bg-white px-4 text-sm text-gray-700 hover:border-[#D84315] hover:text-[#D84315]"
                  >
                    {k.name} courses
                  </Link>
                </li>
              ))}
          </ul>
        </nav>
      </div>

      <Footer />
    </div>
  );
}
