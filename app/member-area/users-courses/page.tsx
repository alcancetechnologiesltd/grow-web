"use client";

import { Search, Play, Clock, BookOpen } from "lucide-react";
import { useState, useEffect, useCallback, useId } from "react";
import Link from "next/link";
import { useAuth } from "../../contexts/AuthContext";
import { lmsCourseUrl } from "../../../lib/lms";
import { coverUrl } from "../../../lib/image";

type OwnedCourse = {
  id: string;
  title: string;
  tutor: string | null;
  progress: number;
  totalLessons: number | null;
  completedLessons: number | null;
  duration: string | null;
  enrolledDate: string | null;
  status: string;
  thumbnail: string | null;
};

const normalizeStatus = (status: unknown, progress: number) => {
  if (status) {
    const s = String(status).toLowerCase();
    if (s.includes("complete")) return "completed";
    if (
      s.includes("in_progress") ||
      s.includes("in-progress") ||
      s.includes("in progress")
    )
      return "in-progress";
    if (s.includes("not") || s.includes("none")) return "not-started";
  }
  // No usable status: derive it from progress.
  if (progress >= 100) return "completed";
  if (progress > 0) return "in-progress";
  return "not-started";
};

const toCount = (v: unknown): number | null => {
  const n = Number(v);
  return v === null || v === undefined || v === "" || Number.isNaN(n)
    ? null
    : n;
};

function normalise(data: any): OwnedCourse[] {
  let items: any[] = [];
  if (Array.isArray(data)) items = data;
  else if (data && Array.isArray(data.data)) items = data.data;
  else if (data && Array.isArray(data.enrolments)) items = data.enrolments;
  else if (data && Array.isArray(data.items)) items = data.items;

  return items.map((e: any, index: number) => {
    const c = e.course || e;
    const courseProgress = c.courseProgress || e.courseProgress || null;
    const progress = Math.min(
      100,
      Math.max(
        0,
        Math.round(
          Number(e.progress ?? c.progress ?? courseProgress?.progress ?? 0) ||
            0,
        ),
      ),
    );
    const rawStatus = e.status ?? c.status ?? courseProgress?.status ?? null;
    const duration = c.duration ?? c.totalDuration ?? null;
    return {
      // Stable key: course id, else enrolment id, else position.
      id: String(c.id || e.courseId || e.id || `enrolment-${index}`),
      title: c.title || c.name || "Untitled",
      tutor: c.tutorName || c.instructor || c.author || c.by || null,
      progress,
      totalLessons: toCount(c.totalLessons ?? c.lessonsCount),
      completedLessons: toCount(
        e.completedLessons ?? courseProgress?.completedLessons,
      ),
      duration: duration ? String(duration) : null,
      enrolledDate:
        e.enrolledAt || e.enrolledDate || c.enrolledAt || c.enrolledDate || null,
      status: normalizeStatus(rawStatus, progress),
      thumbnail: c.thumbnailUrl || c.thumbnail || c.image || null,
    };
  });
}

const formatDate = (iso: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString();
};

/** A link into the LMS that also covers the whole card (stretched link). */
function ActionButton({ course }: { course: OwnedCourse }) {
  return (
    <a
      href={lmsCourseUrl(course.id)}
      className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-[#D84315] text-white text-sm font-medium rounded-lg hover:bg-[#BF360C] transition-colors after:absolute after:inset-0 focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2"
    >
      <Play className="h-4 w-4" aria-hidden="true" />
      {course.status === "completed"
        ? "Review course"
        : course.status === "not-started"
          ? "Start learning"
          : "Continue learning"}
      <span className="sr-only">: {course.title}</span>
    </a>
  );
}

const getStatusColor = (status: string) => {
  switch (status) {
    case "completed":
      return "text-green-700 bg-green-100";
    case "in-progress":
      return "text-blue-700 bg-blue-100";
    default:
      return "text-gray-700 bg-gray-100";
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

/**
 * `MyCourses` — the courses the learner owns, with search and a status filter.
 */
export default function MyCourses() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState("all");
  const searchId = useId();
  const filterId = useId();

  const { token, authReady } = useAuth();
  const [courses, setCourses] = useState<OwnedCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (isCurrent: () => boolean = () => true) => {
      // Wait for the stored session to be read before deciding.
      if (!authReady) return;
      if (!token) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/enrolments/my-enrolments", {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });
        // Global 401 handler will catch unauthorized responses
        if (!res.ok) throw new Error("We couldn't load your courses.");
        const data = await res.json().catch(() => null);
        if (isCurrent()) {
          setCourses(normalise(data));
          setLoaded(true);
        }
      } catch (err: any) {
        if (isCurrent())
          setError(err?.message || "We couldn't load your courses.");
      } finally {
        if (isCurrent()) setLoading(false);
      }
    },
    [token, authReady],
  );

  useEffect(() => {
    let cancelled = false;
    load(() => !cancelled);
    return () => {
      cancelled = true;
    };
  }, [load]);

  const term = searchTerm.trim().toLowerCase();
  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      !term ||
      course.title.toLowerCase().includes(term) ||
      (course.tutor ?? "").toLowerCase().includes(term);
    const matchesFilter = filter === "all" || course.status === filter;
    return matchesSearch && matchesFilter;
  });

  const loginHref = `/auth/login?redirect=${encodeURIComponent(
    "/member-area/users-courses",
  )}`;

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
          <label htmlFor={searchId} className="sr-only">
            Search your courses
          </label>
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400"
            aria-hidden="true"
          />
          <input
            id={searchId}
            type="search"
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#D84315] focus:border-transparent"
          />
        </div>
        <div className="flex gap-2">
          <label htmlFor={filterId} className="sr-only">
            Filter by status
          </label>
          <select
            id={filterId}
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

      {authReady && !token && (
        <div className="p-4 bg-yellow-50 rounded border border-yellow-100 text-sm text-yellow-800">
          <p className="mb-2">Sign in to view your courses.</p>
          <a
            href={loginHref}
            className="inline-block px-3 py-1 bg-[#D84315] text-white rounded"
          >
            Sign in
          </a>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="p-4 bg-red-50 rounded border border-red-100 text-sm text-red-800"
        >
          <p className="mb-2">{error}</p>
          <button
            type="button"
            onClick={() => load()}
            disabled={loading}
            className="px-3 py-1 bg-[#D84315] text-white rounded disabled:opacity-60"
          >
            {loading ? "Retrying…" : "Try again"}
          </button>
        </div>
      )}

      {loading && !loaded && (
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
        {filteredCourses.map((course) => {
          const enrolled = formatDate(course.enrolledDate);
          const hasLessons =
            course.totalLessons !== null && course.totalLessons > 0;
          return (
            <div
              key={course.id}
              className="relative bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Course Thumbnail */}
              <div className="relative bg-gray-200 overflow-hidden">
                <div className="w-full aspect-4/3 sm:aspect-video bg-linear-to-br from-[#D84315] to-[#FF8A50]">
                  {course.thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={coverUrl(course.thumbnail, 480)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover block"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <BookOpen
                        className="h-10 w-10 text-white/60"
                        aria-hidden="true"
                      />
                    </div>
                  )}
                </div>
                <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="flex items-center justify-between text-white text-sm">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                        course.status,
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

                {course.tutor && (
                  <p className="text-sm text-gray-600 mb-3">by {course.tutor}</p>
                )}

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs text-gray-600 mb-1">
                    <span>
                      {hasLessons
                        ? `${course.completedLessons ?? 0}/${course.totalLessons} lessons`
                        : "Progress"}
                    </span>
                    <span>{course.progress}%</span>
                  </div>
                  <div
                    className="w-full bg-gray-200 rounded-full h-2"
                    aria-hidden="true"
                  >
                    <div
                      className="bg-[#D84315] h-2 rounded-full transition-all duration-300"
                      style={{ width: `${course.progress}%` }}
                    ></div>
                  </div>
                </div>

                {/* Course Meta */}
                {(course.duration || enrolled) && (
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-gray-500 mb-4 gap-2">
                    {course.duration ? (
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" aria-hidden="true" />
                        <span className="text-xs">{course.duration}</span>
                      </div>
                    ) : (
                      <span />
                    )}
                    {enrolled && (
                      <span className="text-xs">Bought {enrolled}</span>
                    )}
                  </div>
                )}

                {/* Action Button */}
                <ActionButton course={course} />
              </div>
            </div>
          );
        })}
      </div>

      {!loading && !error && token && filteredCourses.length === 0 && (
        <div className="text-center py-12">
          <BookOpen
            className="h-12 w-12 text-gray-400 mx-auto mb-4"
            aria-hidden="true"
          />
          {courses.length === 0 ? (
            <>
              <h2 className="text-lg font-medium text-gray-900 mb-2">
                You haven&apos;t bought a course yet
              </h2>
              <p className="text-gray-600">
                Buy a course once and keep it for good.
              </p>
              <Link
                href="/courses"
                className="mt-4 inline-block px-4 py-2 bg-[#D84315] text-white text-sm font-medium rounded-lg hover:bg-[#BF360C]"
              >
                Browse courses
              </Link>
            </>
          ) : (
            <>
              <h2 className="text-lg font-medium text-gray-900 mb-2">
                No courses match your search
              </h2>
              <p className="text-gray-600">
                Try a different search or filter.
              </p>
            </>
          )}
        </div>
      )}
    </div>
  );
}
