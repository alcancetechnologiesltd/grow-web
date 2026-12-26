"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import CourseCard from "./CourseCard";
import { coursePath } from "@/lib/seo";
import {
  trackSelectItem,
  trackViewItemList,
  type AnalyticsCourse,
} from "../analytics/eventTracking";
import { coursePriceUsd, formatUsd, priceLabel } from "../../lib/purchases-api";
import {
  ChevronLeft,
  ChevronRight,
  Workflow,
  Search,
  Video,
  MessageSquare,
} from "lucide-react";

/** The course fields the featured row uses. */
export type FeaturedCourse = {
  id: string;
  slug?: string | null;
  title: string;
  tutorName?: string | null;
  thumbnailUrl?: string | null;
  priceUsd?: number | null;
  discountedPriceUsd?: number | null;
  isDiscountActive?: boolean | null;
  category?: { id: string; name: string } | null;
};

type Props = {
  courses?: FeaturedCourse[];
  categories?: { id?: string; name: string }[];
};

const ALL_LABEL = "All";
const LIST = "Home: featured courses";
/** Cards per page on desktop, where the arrows page through the row. */
const PER_PAGE = 4;
/** Same breakpoint as Tailwind's `lg`. */
const WIDE_QUERY = "(min-width: 1024px)";

function iconForCategory(name?: string) {
  const n = name ?? "";
  if (n.includes("Automation")) return Workflow;
  if (n.includes("Research")) return Search;
  if (n.includes("Content")) return Video;
  return MessageSquare;
}

const asItem = (c: FeaturedCourse): AnalyticsCourse => ({
  id: c.id,
  title: c.title,
  category: c.category?.name ? c.category : null,
  price: coursePriceUsd(c),
  listPrice: c.priceUsd ?? null,
});

/**
 * `FeaturedCourses` — the featured course row with category tabs.
 * Phones and tablets swipe through every card; desktop pages through
 * four at a time with the arrows.
 */
export default function FeaturedCourses({ courses, categories }: Props) {
  const tabs = [ALL_LABEL, ...(categories ?? []).map((c) => c.name)];
  const [selectedCategory, setSelectedCategory] = useState(ALL_LABEL);
  const [currentPage, setCurrentPage] = useState(0);
  const rowRef = useRef<HTMLDivElement>(null);

  const sourceCourses = courses ?? [];
  const filteredCourses =
    selectedCategory !== ALL_LABEL
      ? sourceCourses.filter((c) => c.category?.name === selectedCategory)
      : sourceCourses;

  const totalPages = Math.ceil(filteredCourses.length / PER_PAGE);
  const startIndex = currentPage * PER_PAGE;
  const onPage = (i: number) => i >= startIndex && i < startIndex + PER_PAGE;

  // Analytics: the courses in view (the page on desktop, the whole row on
  // smaller screens).
  const shownKey = `${selectedCategory}:${currentPage}:${filteredCourses
    .map((c) => c.id)
    .join(",")}`;
  useEffect(() => {
    if (filteredCourses.length === 0) return;
    const t = setTimeout(() => {
      const wide = window.matchMedia(WIDE_QUERY).matches;
      const shown = wide
        ? filteredCourses.filter((_, i) => onPage(i))
        : filteredCourses;
      trackViewItemList(shown.filter((c) => c.id).map(asItem), LIST);
    }, 1200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shownKey]);

  const canGoPrevious = currentPage > 0;
  const canGoNext = currentPage < totalPages - 1;

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage(0);
    rowRef.current?.scrollTo({ left: 0 });
  };

  return (
    <section
      className="bg-white py-12 sm:py-16"
      aria-labelledby="featured-courses-heading"
    >
      <div className="mx-auto max-w-335 px-6">
        <h2
          id="featured-courses-heading"
          className="mb-4 text-2xl font-bold text-gray-900 sm:mb-6 sm:text-3xl"
        >
          Our Flagship AI Courses
        </h2>
        <p
          className="mb-6 text-base sm:mb-8 sm:text-lg"
          style={{ color: "#4A4A4A" }}
        >
          Learn practical AI skills designed for real-world impact. From
          automation to content creation, build skills you can monetize and grow
          with.
        </p>

        {/* Course Category Tabs */}
        {tabs.length > 1 && (
          <div
            className="mb-6 flex gap-4 overflow-x-auto border-b border-gray-200 pb-4 sm:mb-8"
            role="tablist"
            aria-label="Course categories"
          >
            {tabs.map((category) => (
              <button
                type="button"
                key={category}
                onClick={() => handleCategoryChange(category)}
                className={`whitespace-nowrap pb-2 text-base font-medium focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded-sm ${
                  selectedCategory === category
                    ? "border-b-2 border-gray-900 font-bold text-gray-900"
                    : "text-gray-700 hover:text-gray-900"
                }`}
                role="tab"
                aria-selected={selectedCategory === category}
                aria-controls="course-panel"
              >
                {category}
              </button>
            ))}
          </div>
        )}

        <div
          className="relative"
          role="tabpanel"
          id="course-panel"
          aria-labelledby="featured-courses-heading"
        >
          {/* Desktop arrows */}
          {canGoPrevious && (
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
              className="absolute -left-4 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-gray-900 text-white shadow-lg hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 lg:flex"
              aria-label="Previous courses"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
          )}
          {canGoNext && (
            <button
              type="button"
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages - 1, p + 1))
              }
              className="absolute -right-4 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-gray-900 text-white shadow-lg hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 lg:flex"
              aria-label="Next courses"
            >
              <ChevronRight className="h-6 w-6" aria-hidden="true" />
            </button>
          )}

          {sourceCourses.length === 0 && (
            <p className="py-8 text-base" style={{ color: "#4A4A4A" }}>
              New courses are on the way. Check back soon.
            </p>
          )}

          {/* Below lg: a swipeable row, the next card peeking in.
              lg and up: a 4-column grid showing the current page. */}
          {filteredCourses.length > 0 && (
            <div
              ref={rowRef}
              tabIndex={0}
              role="region"
              aria-label="Featured courses, scroll sideways for more"
              className="-mx-6 snap-x snap-mandatory scroll-px-6 overflow-x-auto px-6 pb-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D84315] lg:mx-0 lg:overflow-visible lg:px-0 lg:pb-0"
            >
              <ul className="flex gap-4 lg:grid lg:grid-cols-4 lg:gap-6">
                {filteredCourses.map((course, i) => {
                  const usd = coursePriceUsd(course);
                  return (
                    <li
                      key={course.id}
                      className={`w-[82%] shrink-0 snap-start sm:w-[45%] lg:w-auto ${
                        onPage(i) ? "" : "lg:hidden"
                      }`}
                    >
                      <CourseCard
                        title={course.title}
                        instructor={course.tutorName ?? "AlcanceNG Team"}
                        rating={0}
                        reviewCount={0}
                        price={priceLabel(course)}
                        originalPrice={
                          usd !== null &&
                          course.priceUsd != null &&
                          usd < course.priceUsd
                            ? formatUsd(course.priceUsd)
                            : undefined
                        }
                        icon={iconForCategory(course.category?.name)}
                        href={coursePath(course)}
                        courseId={course.id}
                        imageUrl={
                          course.thumbnailUrl /* CourseCard resizes it */
                        }
                        onSelect={() =>
                          trackSelectItem(asItem(course), LIST, i)
                        }
                      />
                    </li>
                  );
                })}
                {/* Keeps a gap after the last card when scrolled to the end. */}
                <li aria-hidden="true" className="w-2 shrink-0 lg:hidden" />
              </ul>
            </div>
          )}
        </div>

        {/* Explore Button */}
        <div className="mt-8 sm:mt-10">
          <Link
            href="/courses"
            className="inline-block rounded border-2 px-6 py-3 text-base font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2"
            style={{ borderColor: "#D84315", color: "#D84315" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#FFF3E0";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
          >
            Explore All AI-Powered Skills
          </Link>
        </div>
      </div>
    </section>
  );
}
