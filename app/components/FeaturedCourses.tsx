"use client";
import { coursePath } from "@/lib/seo";

import { useState, useEffect } from "react";
import Link from "next/link";
import CourseCard from "./CourseCard";
import {
  trackSelectItem,
  trackViewItemList,
  type AnalyticsCourse,
} from "../analytics/eventTracking";
import {
  coursePriceUsd,
  formatUsd,
  priceLabel,
} from "../../lib/purchases-api";
import {
  ChevronLeft,
  ChevronRight,
  Workflow,
  Search,
  Video,
  MessageSquare,
} from "lucide-react";

type CourseCategory = string;

// No hardcoded categories — use backend-provided categories only.

type Props = {
  courses?: any[];
  categories?: { id?: string; name: string }[];
};

/**
 * `FeaturedCourses` — displays flagship AI skills courses.
 * Keeps state minimal and avoids expensive computations during render.
 *
 * @returns {JSX.Element} The featured courses section.
 */
export default function FeaturedCourses({ courses, categories }: Props) {
  const ALL_LABEL = "All";

  const categoryNames: CourseCategory[] =
    categories && categories.length > 0 ? categories.map((c) => c.name) : [];

  const displayedCategories = [ALL_LABEL, ...categoryNames];

  const initialCategory: CourseCategory = ALL_LABEL;

  const [selectedCategory, setSelectedCategory] =
    useState<CourseCategory>(initialCategory);
  const [currentPage, setCurrentPage] = useState(0);

  // When backend categories change, reset selected category and page
  useEffect(() => {
    setSelectedCategory(initialCategory);
    setCurrentPage(0);
  }, [initialCategory]);

  const sourceCourses = courses ?? [];
  const filteredCourses =
    selectedCategory && selectedCategory !== ALL_LABEL
      ? sourceCourses.filter((course) => {
          const courseCategory =
            course.category?.name || String(course.category || "");
          return courseCategory === selectedCategory;
        })
      : sourceCourses;

  const coursesPerPage = 4;
  const totalPages = Math.ceil(filteredCourses.length / coursesPerPage);
  const startIndex = currentPage * coursesPerPage;
  const displayedCourses = filteredCourses.slice(
    startIndex,
    startIndex + coursesPerPage
  );

  // Analytics: the featured courses shown, and which one is opened.
  const LIST = "Home: featured courses";
  const asItem = (c: any): AnalyticsCourse => ({
    id: c.id,
    title: c.title,
    category: c.category?.name ? c.category : null,
    price: coursePriceUsd(c),
    listPrice: c.priceUsd ?? null,
  });
  const shownKey = displayedCourses.map((c: any) => c.id).join(",");
  useEffect(() => {
    if (!shownKey) return;
    const t = setTimeout(
      () =>
        trackViewItemList(
          displayedCourses.filter((c: any) => c.id).map(asItem),
          LIST,
        ),
      1200,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shownKey]);

  const handlePrevious = () => {
    setCurrentPage((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentPage((prev) => Math.min(totalPages - 1, prev + 1));
  };

  const canGoPrevious = currentPage > 0;
  const canGoNext = currentPage < totalPages - 1;

  // Reset to first page when category changes
  const handleCategoryChange = (category: CourseCategory) => {
    setSelectedCategory(category);
    setCurrentPage(0);
  };

  return (
    <section
      className="bg-white py-16"
      aria-labelledby="featured-courses-heading"
    >
      <div className="mx-auto max-w-335 px-6">
        <h2
          id="featured-courses-heading"
          className="mb-6 text-3xl font-bold text-gray-900"
        >
          Our Flagship AI Courses
        </h2>
        <p className="mb-8 text-lg" style={{ color: "#4A4A4A" }}>
          Learn practical AI skills designed for real-world impact. From
          automation to content creation, build skills you can monetize and grow
          with.
        </p>

        {/* Course Category Tabs */}
        <div
          className="mb-8 flex gap-4 overflow-x-auto border-b border-gray-200 pb-4"
          role="tablist"
          aria-label="Course categories"
        >
          {displayedCategories.map((category) => (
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

        {/* Course Grid with Navigation */}
        <div
          className="relative"
          role="tabpanel"
          id="course-panel"
          aria-labelledby="featured-courses-heading"
        >
          {/* Navigation Buttons */}
          {canGoPrevious && (
            <button
              type="button"
              onClick={handlePrevious}
              className="absolute -left-4 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-gray-900 text-white shadow-lg hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 lg:flex"
              aria-label="Previous courses"
            >
              <ChevronLeft className="h-6 w-6" aria-hidden="true" />
            </button>
          )}
          {canGoNext && (
            <button
              type="button"
              onClick={handleNext}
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

          {/* Course Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {displayedCourses.map((course, i) => {
              const iconForCategory = (cat?: any) => {
                const catName = cat?.name || String(cat || "");
                if (catName.includes("Automation")) return Workflow;
                if (catName.includes("Research")) return Search;
                if (catName.includes("Content")) return Video;
                return MessageSquare;
              };

              const usd = coursePriceUsd(course);
              return (
                <CourseCard
                  key={course.id}
                  title={course.title}
                  instructor={
                    course.instructor ?? course.tutorName ?? "AlcanceNG Team"
                  }
                  rating={course.rating ?? 0}
                  reviewCount={course.reviewCount ?? 0}
                  price={priceLabel(course)}
                  originalPrice={
                    usd !== null && course.priceUsd != null && usd < course.priceUsd
                      ? formatUsd(course.priceUsd)
                      : undefined
                  }
                  icon={iconForCategory(course.category)}
                  badge={course.badge}
                  href={course.id ? coursePath(course) : course.href}
                  courseId={course.id}
                  imageUrl={course.thumbnailUrl /* CourseCard resizes it */}
                  onSelect={() =>
                    course.id &&
                    trackSelectItem(asItem(course), LIST, startIndex + i)
                  }
                />
              );
            })}
          </div>
        </div>

        {/* Explore Button */}
        <div className="mt-10">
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
