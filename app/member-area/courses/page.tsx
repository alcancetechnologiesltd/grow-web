"use client";

import { Search, Play, Clock, BookOpen } from "lucide-react";
import { useState } from "react";

/**
 * `MyCourses` — displays the user's enrolled courses with search and filters.
 * Keep business logic minimal; fetch data via hooks or server actions when needed.
 *
 * @returns {JSX.Element} The my-courses view.
 */
export default function MyCourses() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");

  const courses = [
    {
      id: 1,
      title: "React Fundamentals",
      instructor: "Sarah Johnson",
      progress: 75,
      totalLessons: 24,
      completedLessons: 18,
      duration: "8h 30m",
      enrolledDate: "2024-01-15",
      status: "in-progress",
      thumbnail: "/images/course-thumbnails/react.jpg",
      category: "Frontend",
    },
    {
      id: 2,
      title: "Advanced JavaScript",
      instructor: "Mike Chen",
      progress: 45,
      totalLessons: 32,
      completedLessons: 14,
      duration: "12h 45m",
      enrolledDate: "2024-01-10",
      status: "in-progress",
      thumbnail: "/images/course-thumbnails/js.jpg",
      category: "Programming",
    },
    {
      id: 3,
      title: "UI/UX Design Principles",
      instructor: "Emma Davis",
      progress: 100,
      totalLessons: 20,
      completedLessons: 20,
      duration: "6h 15m",
      enrolledDate: "2023-12-20",
      status: "completed",
      thumbnail: "/images/course-thumbnails/uiux.jpg",
      category: "Design",
    },
    {
      id: 4,
      title: "Node.js Backend Development",
      instructor: "Alex Rodriguez",
      progress: 0,
      totalLessons: 28,
      completedLessons: 0,
      duration: "10h 20m",
      enrolledDate: "2024-01-20",
      status: "not-started",
      thumbnail: "/images/course-thumbnails/nodejs.jpg",
      category: "Backend",
    },
  ];

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.instructor.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === "all" || course.status === filter;
    return matchesSearch && matchesFilter;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "text-green-600 bg-green-100";
      case "in-progress":
        return "text-blue-600 bg-blue-100";
      case "not-started":
        return "text-gray-600 bg-gray-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return "Completed";
      case "in-progress":
        return "In Progress";
      case "not-started":
        return "Not Started";
      default:
        return "Unknown";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Courses</h1>
          <p className="text-gray-600">
            Track your learning progress and continue where you left off
          </p>
        </div>
        <button
          type="button"
          className="px-4 py-2 bg-[#D84315] text-white text-sm font-medium rounded-lg hover:bg-[#BF360C] transition-colors"
        >
          Browse More Courses
        </button>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D84315] focus:border-transparent"
          />
        </div>
        <div className="flex gap-2">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D84315] focus:border-transparent"
          >
            <option value="all">All Courses</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
            <option value="not-started">Not Started</option>
          </select>
        </div>
      </div>

      {/* Courses Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCourses.map((course) => (
          <div
            key={course.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
          >
            {/* Course Thumbnail */}
            <div className="aspect-video bg-gray-200 relative">
              <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <div className="flex items-center justify-between text-white text-sm">
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                      course.status
                    )}`}
                  >
                    {getStatusText(course.status)}
                  </span>
                  <span>{course.progress}%</span>
                </div>
              </div>
            </div>

            {/* Course Content */}
            <div className="p-4">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-gray-900 line-clamp-2">
                  {course.title}
                </h3>
              </div>

              <p className="text-sm text-gray-600 mb-3">
                by {course.instructor}
              </p>

              {/* Progress Bar */}
              <div className="mb-3">
                <div className="flex justify-between text-xs text-gray-600 mb-1">
                  <span>
                    {course.completedLessons}/{course.totalLessons} lessons
                  </span>
                  <span>{course.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-[#D84315] h-2 rounded-full transition-all duration-300"
                    style={{ width: `${course.progress}%` }}
                  ></div>
                </div>
              </div>

              {/* Course Meta */}
              <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>{course.duration}</span>
                </div>
                <span>
                  Enrolled {new Date(course.enrolledDate).toLocaleDateString()}
                </span>
              </div>

              {/* Action Button */}
              <button
                type="button"
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-[#D84315] text-white text-sm font-medium rounded-lg hover:bg-[#BF360C] transition-colors"
              >
                <Play className="h-4 w-4" />
                {course.status === "completed"
                  ? "Review Course"
                  : course.status === "not-started"
                  ? "Start Learning"
                  : "Continue Learning"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredCourses.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No courses found
          </h3>
          <p className="text-gray-600">
            Try adjusting your search or filter criteria
          </p>
        </div>
      )}
    </div>
  );
}
