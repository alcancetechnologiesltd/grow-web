"use client";

import { Search, Play, Clock, BookOpen } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../../contexts/AuthContext";
import { lmsCourseUrl } from "../../../lib/lms";

/**
 * `MyCourses` — displays the user's enrolled courses with search and filters.
 * Keep business logic minimal; fetch data via hooks or server actions when needed.
 *
 * @returns {JSX.Element} The my-courses view.
 */
export default function MyCourses() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");

  const { token, openLogin } = useAuth();
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const normalizeStatus = (status?: string | null) => {
    if (!status) return "in-progress";
    const s = String(status).toLowerCase();
    if (s.includes("complete")) return "completed";
    if (
      s.includes("in_progress") ||
      s.includes("in-progress") ||
      s.includes("in progress")
    )
      return "in-progress";
    if (s.includes("not") || s.includes("none")) return "not-started";
    return s;
  };

  useEffect(() => {
    if (!token) return;

    let cancelled = false;
    const fetchEnrolments = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/enrolments/my-enrolments", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        // Global 401 handler will catch unauthorized responses
        if (!res.ok) {
          throw new Error(`Failed to fetch enrolments: ${res.statusText}`);
        }

        const data = await res.json().catch(() => null);

        let items: any[] = [];
        if (Array.isArray(data)) items = data;
        else if (data && Array.isArray(data.data)) items = data.data;
        else if (data && Array.isArray(data.enrolments))
          items = data.enrolments;
        else if (data && data.items && Array.isArray(data.items))
          items = data.items;

        const normalized = items.map((e: any) => {
          const c = e.course || e;
          const courseProgress = c.courseProgress || e.courseProgress || null;
          const rawStatus =
            e.status ?? c.status ?? courseProgress?.status ?? null;
          const status = normalizeStatus(rawStatus);
          const progress =
            e.progress ?? c.progress ?? courseProgress?.progress ?? 0;
          return {
            id: c.id || e.courseId || e.id || Math.random(),
            title: c.title || c.name || "Untitled",
            By: c.tutorName || c.instructor || c.author || c.by || "Unknown",
            progress: Math.round(Number(progress) || 0),
            totalLessons: c.totalLessons ?? c.lessonsCount ?? 0,
            completedLessons:
              e.completedLessons ?? courseProgress?.completedLessons ?? 0,
            duration: c.duration ?? c.totalDuration ?? "",
            enrolledDate:
              e.enrolledAt ||
              e.enrolledDate ||
              c.enrolledAt ||
              c.enrolledDate ||
              new Date().toISOString(),
            status,
            thumbnail:
              c.thumbnailUrl ||
              c.thumbnail ||
              c.image ||
              "/images/course-thumbnails/default.jpg",
            category: c.category?.name || c.category || "General",
          };
        });

        if (!cancelled) setCourses(normalized);
      } catch (err: any) {
        if (!cancelled) setError(err?.message || "Failed to fetch enrolments");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchEnrolments();
    return () => {
      cancelled = true;
    };
  }, [token, openLogin]);

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.By.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filter === "all" || course.status === filter;
    return matchesSearch && matchesFilter;
  });

  function ActionButton({
    course,
    token,
  }: {
    course: any;
    token?: string | null;
  }) {
    const router = useRouter();

    const handleClick = (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      // Navigate to learning page for this course
      window.location.assign(lmsCourseUrl(course.id));
    };

    return (
      <button
        type="button"
        onClick={handleClick}
        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-[#D84315] text-white text-sm font-medium rounded-lg hover:bg-[#BF360C] transition-colors"
      >
        <Play className="h-4 w-4" />
        {course.status === "completed"
          ? "Review Course"
          : course.status === "not-started"
          ? "Start Learning"
          : "Continue Learning"}
      </button>
    );
  }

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
            consileconsile Track your learning progress and continue where you
            left off
          </p>
        </div>
        <Link
          href="/courses"
          className="inline-flex items-center px-4 py-2 bg-[#D84315] text-white text-sm font-medium rounded-lg hover:bg-[#BF360C] transition-colors"
        >
          Browse More Courses
        </Link>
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

      {!token && (
        <div className="p-4 bg-yellow-50 rounded border border-yellow-100 text-sm text-yellow-800">
          <p className="mb-2">Sign in to view your enrolled courses.</p>
          <button
            type="button"
            onClick={openLogin}
            className="px-3 py-1 bg-[#D84315] text-white rounded"
          >
            Sign in
          </button>
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden animate-pulse"
            >
              <div className="w-full aspect-4/3 sm:aspect-video bg-gray-200" />
              <div className="p-4 space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
                <div className="h-8 bg-gray-200 rounded w-full" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Courses Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredCourses.map((course) => (
          <div
            key={course.id}
            className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
          >
            {/* Course Thumbnail */}
            <div className="relative bg-gray-200 overflow-hidden">
              <div className="w-full aspect-4/3 sm:aspect-video bg-gray-200">
                <img
                  src={course.thumbnail}
                  alt={`${course.title} thumbnail`}
                  loading="lazy"
                  className="w-full h-full object-cover block"
                />
              </div>
              <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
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
                <h3 className="font-semibold text-gray-900 line-clamp-2 text-base md:text-lg">
                  {course.title}
                </h3>
              </div>

              <p className="text-sm text-gray-600 mb-3">by {course.By}</p>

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
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-gray-500 mb-4 gap-2">
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span className="text-xs">{course.duration}</span>
                </div>
                <span className="text-xs">
                  Enrolled {new Date(course.enrolledDate).toLocaleDateString()}
                </span>
              </div>

              {/* Action Button */}
              <ActionButton course={course} token={token} />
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
