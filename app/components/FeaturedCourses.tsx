"use client";

import { useState } from "react";
import CourseCard from "./CourseCard";
import {
  ChevronLeft,
  ChevronRight,
  Globe,
  Code2,
  Atom,
  FileCode,
  BarChart3,
  Cloud,
  Smartphone,
  Palette,
} from "lucide-react";

type CourseCategory =
  | "Python"
  | "Web Development"
  | "Data Science"
  | "AWS"
  | "Drawing";

const allCourses = [
  {
    id: 1,
    title: "The Complete 2024 Web Development Bootcamp",
    instructor: "Dr. Angela Yu",
    rating: 4.7,
    reviewCount: 398420,
    price: "FREE",
    originalPrice: "$84.99",
    icon: Globe,
    badge: "New",
    category: "Web Development" as CourseCategory,
  },
  {
    id: 2,
    title: "Python for Data Science and Machine Learning Bootcamp",
    instructor: "Jose Portilla",
    rating: 4.6,
    reviewCount: 156892,
    price: "FREE",
    originalPrice: "$84.99",
    icon: Code2,
    badge: "New",
    category: "Python" as CourseCategory,
  },
  {
    id: 3,
    title: "React - The Complete Guide 2024",
    instructor: "Maximilian Schwarzmüller",
    rating: 4.6,
    reviewCount: 203445,
    price: "FREE",
    originalPrice: "$84.99",
    icon: Atom,
    category: "Web Development" as CourseCategory,
  },
  {
    id: 4,
    title: "Complete JavaScript Course 2024: From Zero to Expert",
    instructor: "Jonas Schmedtmann",
    rating: 4.7,
    reviewCount: 178234,
    price: "FREE",
    originalPrice: "$84.99",
    icon: FileCode,
    badge: "New",
    category: "Web Development" as CourseCategory,
  },
  {
    id: 5,
    title: "The Data Science Course: Complete Data Science Bootcamp",
    instructor: "365 Careers",
    rating: 4.5,
    reviewCount: 123456,
    price: "FREE",
    originalPrice: "$84.99",
    icon: BarChart3,
    category: "Data Science" as CourseCategory,
  },
  {
    id: 6,
    title: "AWS Certified Solutions Architect - Associate",
    instructor: "Stephane Maarek",
    rating: 4.7,
    reviewCount: 234567,
    price: "FREE",
    originalPrice: "$84.99",
    icon: Cloud,
    badge: "New",
    category: "AWS" as CourseCategory,
  },
  {
    id: 7,
    title: "The Complete Digital Marketing Course - 12 Courses in 1",
    instructor: "Rob Percival",
    rating: 4.4,
    reviewCount: 89234,
    price: "FREE",
    originalPrice: "$84.99",
    icon: Smartphone,
    category: "Web Development" as CourseCategory,
  },
  {
    id: 8,
    title: "iOS & Swift - The Complete iOS App Development Bootcamp",
    instructor: "Dr. Angela Yu",
    rating: 4.8,
    reviewCount: 112345,
    price: "FREE",
    originalPrice: "$84.99",
    icon: Smartphone,
    badge: "New",
    category: "Web Development" as CourseCategory,
  },
  {
    id: 9,
    title: "Python Programming Masterclass",
    instructor: "Tim Buchalka",
    rating: 4.5,
    reviewCount: 98765,
    price: "FREE",
    originalPrice: "$84.99",
    icon: Code2,
    category: "Python" as CourseCategory,
  },
  {
    id: 10,
    title: "Machine Learning A-Z: AI, Python & R",
    instructor: "Kirill Eremenko",
    rating: 4.6,
    reviewCount: 187234,
    price: "FREE",
    originalPrice: "$84.99",
    icon: BarChart3,
    badge: "New",
    category: "Data Science" as CourseCategory,
  },
  {
    id: 11,
    title: "AWS Certified Cloud Practitioner",
    instructor: "Stephane Maarek",
    rating: 4.6,
    reviewCount: 145678,
    price: "FREE",
    originalPrice: "$84.99",
    icon: Cloud,
    category: "AWS" as CourseCategory,
  },
  {
    id: 12,
    title: "Drawing Fundamentals: Complete Course",
    instructor: "Scott Harris",
    rating: 4.7,
    reviewCount: 56789,
    price: "FREE",
    originalPrice: "$84.99",
    icon: Palette,
    badge: "New",
    category: "Drawing" as CourseCategory,
  },
];

const categories: CourseCategory[] = [
  "Python",
  "Web Development",
  "Data Science",
  "AWS",
  "Drawing",
];

/**
 * `FeaturedCourses` — displays a paginated grid of highlighted courses by category.
 * Keeps state minimal and avoids expensive computations during render.
 *
 * @returns {JSX.Element} The featured courses section.
 */
export default function FeaturedCourses() {
  const [selectedCategory, setSelectedCategory] =
    useState<CourseCategory>("Python");
  const [currentPage, setCurrentPage] = useState(0);

  const filteredCourses = allCourses.filter(
    (course) => course.category === selectedCategory
  );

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
          A broad selection of courses
        </h2>
        <p className="mb-8 text-lg" style={{ color: "#4A4A4A" }}>
          Choose from over 220,000 online video courses with new additions
          published every month
        </p>

        {/* Course Category Tabs */}
        <div
          className="mb-8 flex gap-4 overflow-x-auto border-b pb-4"
          role="tablist"
          aria-label="Course categories"
        >
          {categories.map((category) => (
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
            {displayedCourses.map((course) => (
              <CourseCard key={course.id} {...course} />
            ))}
          </div>
        </div>

        {/* Explore Button */}
        <div className="mt-10">
          <button
            type="button"
            className="rounded border-2 border-gray-900 px-6 py-3 text-base font-bold text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
          >
            Explore {selectedCategory}
          </button>
        </div>
      </div>
    </section>
  );
}
