"use client";

import { useState } from "react";
import { Workflow, Search, Video, MessageSquare } from "lucide-react";
import CourseCard from "../components/CourseCard";

type CourseCategory =
  | "All"
  | "AI Automation"
  | "AI Research"
  | "AI Content"
  | "Prompt Engineering";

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

const categories: CourseCategory[] = [
  "All",
  "AI Automation",
  "AI Research",
  "AI Content",
  "Prompt Engineering",
];

export default function CoursesPage() {
  const [selectedCategory, setSelectedCategory] =
    useState<CourseCategory>("All");

  const filteredCourses =
    selectedCategory === "All"
      ? allCourses
      : allCourses.filter((course) => course.category === selectedCategory);

  return (
    <main className="min-h-screen bg-white">
      <div className="mx-auto max-w-335 px-6 py-16">
        <div className="mb-12">
          <h1 className="mb-4 text-4xl font-bold text-gray-900">
            All AI-Powered Skills
          </h1>
          <p className="text-lg" style={{ color: "#4A4A4A" }}>
            Explore our complete catalog of AI courses. Master automation,
            research, content creation, and prompt engineering to unlock new
            opportunities.
          </p>
        </div>

        {/* Category Filter */}
        <div
          className="mb-8 flex gap-4 overflow-x-auto border-b pb-4"
          role="tablist"
          aria-label="Course categories"
        >
          {categories.map((category) => (
            <button
              type="button"
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`whitespace-nowrap pb-2 text-base font-medium focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded-sm ${
                selectedCategory === category
                  ? "border-b-2 border-gray-900 font-bold text-gray-900"
                  : "text-gray-700 hover:text-gray-900"
              }`}
              role="tab"
              aria-selected={selectedCategory === category}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Courses Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredCourses.map((course) => (
            <CourseCard key={course.id} {...course} />
          ))}
        </div>
      </div>
    </main>
  );
}
