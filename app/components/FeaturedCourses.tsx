"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import CourseCard from "./CourseCard";
import {
  ChevronLeft,
  ChevronRight,
  Workflow,
  Search,
  Video,
  MessageSquare,
} from "lucide-react";

type CourseCategory = string;

const allCourses = [
  {
    id: 1,
    title: "AI Automation: Build Smart Systems",
    instructor: "AlcanceNG Team",
    rating: 4.9,
    reviewCount: 1234,
    price: "FREE",
    originalPrice: "$84.99",
    icon: Workflow,
    badge: "New",
    category: "AI Automation" as CourseCategory,
  },
  {
    id: 2,
    title: "AI Research Assistant Mastery",
    instructor: "AlcanceNG Team",
    rating: 4.8,
    reviewCount: 987,
    price: "FREE",
    originalPrice: "$84.99",
    icon: Search,
    badge: "New",
    category: "AI Research" as CourseCategory,
  },
  {
    id: 3,
    title: "AI-Powered Content Creation (Faceless)",
    instructor: "AlcanceNG Team",
    rating: 4.9,
    reviewCount: 2156,
    price: "FREE",
    originalPrice: "$84.99",
    icon: Video,
    badge: "New",
    category: "AI Content" as CourseCategory,
  },
  {
    id: 4,
    title: "Prompt Engineering: Master AI Communication",
    instructor: "AlcanceNG Team",
    rating: 4.9,
    reviewCount: 1876,
    price: "FREE",
    originalPrice: "$84.99",
    icon: MessageSquare,
    badge: "New",
    category: "Prompt Engineering" as CourseCategory,
  },
  {
    id: 5,
    title: "Advanced AI Automation Workflows",
    instructor: "AlcanceNG Team",
    rating: 4.8,
    reviewCount: 1045,
    price: "FREE",
    originalPrice: "$84.99",
    icon: Workflow,
    category: "AI Automation" as CourseCategory,
  },
  {
    id: 6,
    title: "AI Research for Academic Excellence",
    instructor: "AlcanceNG Team",
    rating: 4.7,
    reviewCount: 892,
    price: "FREE",
    originalPrice: "$84.99",
    icon: Search,
    category: "AI Research" as CourseCategory,
  },
  {
    id: 7,
    title: "AI Content Strategy & Monetization",
    instructor: "AlcanceNG Team",
    rating: 4.8,
    reviewCount: 1654,
    price: "FREE",
    originalPrice: "$84.99",
    icon: Video,
    category: "AI Content" as CourseCategory,
  },
  {
    id: 8,
    title: "Advanced Prompt Engineering Techniques",
    instructor: "AlcanceNG Team",
    rating: 4.9,
    reviewCount: 1432,
    price: "FREE",
    originalPrice: "$84.99",
    icon: MessageSquare,
    category: "Prompt Engineering" as CourseCategory,
  },
];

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

  const sourceCourses = courses && courses.length > 0 ? courses : allCourses;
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
          className="mb-8 flex gap-4 overflow-x-auto border-b pb-4"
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

          {/* Course Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {displayedCourses.map((course) => {
              const iconForCategory = (cat?: any) => {
                const catName = cat?.name || String(cat || "");
                if (catName.includes("Automation")) return Workflow;
                if (catName.includes("Research")) return Search;
                if (catName.includes("Content")) return Video;
                return MessageSquare;
              };

              // Format price from backend
              const formatPrice = (
                price?: number | string,
                discountedPrice?: number | string,
                isDiscountActive?: boolean
              ) => {
                const priceNum =
                  typeof price === "string" ? parseFloat(price) : price;
                const discountNum =
                  typeof discountedPrice === "string"
                    ? parseFloat(discountedPrice)
                    : discountedPrice;

                if (
                  priceNum === 0 ||
                  priceNum === undefined ||
                  priceNum === null ||
                  isNaN(priceNum)
                )
                  return "FREE";
                if (
                  isDiscountActive &&
                  discountNum !== undefined &&
                  discountNum !== null &&
                  !isNaN(discountNum)
                ) {
                  return `₦${discountNum.toLocaleString()}`;
                }
                return `₦${priceNum.toLocaleString()}`;
              };

              const priceNum =
                typeof course.price === "string"
                  ? parseFloat(course.price)
                  : course.price;
              const discountNum =
                typeof course.discountedPrice === "string"
                  ? parseFloat(course.discountedPrice)
                  : course.discountedPrice;
              const originalPriceFormatted =
                priceNum > 0 &&
                course.isDiscountActive &&
                discountNum &&
                !isNaN(priceNum)
                  ? `₦${priceNum.toLocaleString()}`
                  : undefined;

              return (
                <CourseCard
                  key={course.id}
                  title={course.title}
                  instructor={
                    course.instructor ?? course.tutorName ?? "AlcanceNG Team"
                  }
                  rating={course.rating ?? 4.8}
                  reviewCount={course.reviewCount ?? 0}
                  price={formatPrice(
                    course.price,
                    course.discountedPrice,
                    course.isDiscountActive
                  )}
                  originalPrice={originalPriceFormatted}
                  icon={iconForCategory(course.category)}
                  badge={course.badge}
                  href={course.slug ? `/courses/${course.slug}` : course.href}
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
