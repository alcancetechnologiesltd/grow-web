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
} from "lucide-react";

const featuredCourses = [
  {
    id: 1,
    title: "The Complete 2024 Web Development Bootcamp",
    instructor: "Dr. Angela Yu",
    rating: 4.7,
    reviewCount: 398420,
    price: "$13.99",
    originalPrice: "$84.99",
    icon: Globe,
    badge: "Bestseller",
  },
  {
    id: 2,
    title: "Python for Data Science and Machine Learning Bootcamp",
    instructor: "Jose Portilla",
    rating: 4.6,
    reviewCount: 156892,
    price: "$13.99",
    originalPrice: "$84.99",
    icon: Code2,
    badge: "Bestseller",
  },
  {
    id: 3,
    title: "React - The Complete Guide 2024",
    instructor: "Maximilian Schwarzmüller",
    rating: 4.6,
    reviewCount: 203445,
    price: "$13.99",
    originalPrice: "$84.99",
    icon: Atom,
  },
  {
    id: 4,
    title: "Complete JavaScript Course 2024: From Zero to Expert",
    instructor: "Jonas Schmedtmann",
    rating: 4.7,
    reviewCount: 178234,
    price: "$13.99",
    originalPrice: "$84.99",
    icon: FileCode,
    badge: "Bestseller",
  },
  {
    id: 5,
    title: "The Data Science Course: Complete Data Science Bootcamp",
    instructor: "365 Careers",
    rating: 4.5,
    reviewCount: 123456,
    price: "$13.99",
    originalPrice: "$84.99",
    icon: BarChart3,
  },
  {
    id: 6,
    title: "AWS Certified Solutions Architect - Associate",
    instructor: "Stephane Maarek",
    rating: 4.7,
    reviewCount: 234567,
    price: "$13.99",
    originalPrice: "$84.99",
    icon: Cloud,
    badge: "Bestseller",
  },
  {
    id: 7,
    title: "The Complete Digital Marketing Course - 12 Courses in 1",
    instructor: "Rob Percival",
    rating: 4.4,
    reviewCount: 89234,
    price: "$13.99",
    originalPrice: "$84.99",
    icon: Smartphone,
  },
  {
    id: 8,
    title: "iOS & Swift - The Complete iOS App Development Bootcamp",
    instructor: "Dr. Angela Yu",
    rating: 4.8,
    reviewCount: 112345,
    price: "$13.99",
    originalPrice: "$84.99",
    icon: Smartphone,
    badge: "Bestseller",
  },
];

export default function FeaturedCourses() {
  return (
    <section
      className="bg-white py-16"
      aria-labelledby="featured-courses-heading"
    >
      <div className="mx-auto max-w-[1340px] px-6">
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
          <button
            className="whitespace-nowrap border-b-2 border-gray-900 pb-2 text-base font-bold text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded-sm"
            role="tab"
            aria-selected="true"
            aria-controls="course-panel"
          >
            Python
          </button>
          <button
            className="whitespace-nowrap pb-2 text-base font-medium text-gray-700 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded-sm"
            role="tab"
            aria-selected="false"
            aria-controls="course-panel"
          >
            Web Development
          </button>
          <button
            className="whitespace-nowrap pb-2 text-base font-medium text-gray-700 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded-sm"
            role="tab"
            aria-selected="false"
            aria-controls="course-panel"
          >
            Data Science
          </button>
          <button
            className="whitespace-nowrap pb-2 text-base font-medium text-gray-700 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded-sm"
            role="tab"
            aria-selected="false"
            aria-controls="course-panel"
          >
            AWS
          </button>
          <button
            className="whitespace-nowrap pb-2 text-base font-medium text-gray-700 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 rounded-sm"
            role="tab"
            aria-selected="false"
            aria-controls="course-panel"
          >
            Drawing
          </button>
        </div>

        {/* Course Grid with Navigation */}
        <div
          className="relative"
          role="tabpanel"
          id="course-panel"
          aria-labelledby="featured-courses-heading"
        >
          {/* Navigation Buttons */}
          <button
            className="absolute -left-4 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-gray-900 text-white shadow-lg hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 lg:flex"
            aria-label="Previous courses"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
          <button
            className="absolute -right-4 top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-gray-900 text-white shadow-lg hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 lg:flex"
            aria-label="Next courses"
          >
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>

          {/* Course Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredCourses.slice(0, 8).map((course) => (
              <CourseCard key={course.id} {...course} />
            ))}
          </div>
        </div>

        {/* Explore Button */}
        <div className="mt-10">
          <button className="rounded border-2 border-gray-900 px-6 py-3 text-base font-bold text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2">
            Explore Python
          </button>
        </div>
      </div>
    </section>
  );
}
