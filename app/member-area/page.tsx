"use client";
import { coursePath } from "@/lib/seo";

import Link from "next/link";
import { BookOpen, CheckCircle2, PlayCircle } from "lucide-react";
import { WelcomeSection } from "../components/member-area/members-dashboard/WelcomeSection";
import { StatsGrid } from "../components/member-area/members-dashboard/StatsGrid";
import { fetchCourses } from "../../lib/courses-api";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { RecentCourses } from "../components/member-area/members-dashboard/RecentCourses";
import { QuickActions } from "../components/member-area/members-dashboard/QuickActions";
import SectionShell from "../components/member-area/members-dashboard/SectionShell";
import { CoursesSkeleton } from "../components/member-area/members-dashboard/Skeletons";
import { useAuth } from "../contexts/AuthContext";
import { lmsCourseUrl } from "../../lib/lms";
import { priceLabel } from "../../lib/purchases-api";
import { coverUrl } from "../../lib/image";

type Enrolment = {
  id: string;
  title: string;
  progress: number;
  /** When the course was bought (the enrolment date), if known. */
  boughtAt: string | null;
  tutor: string | null;
};

/** Normalises the different shapes /api/enrolments/my-enrolments has returned. */
function normaliseEnrolments(data: any): Enrolment[] {
  let items: any[] = [];
  if (Array.isArray(data)) items = data;
  else if (data && Array.isArray(data.data)) items = data.data;
  else if (data && Array.isArray(data.enrolments)) items = data.enrolments;
  else if (data && Array.isArray(data.items)) items = data.items;

  return items.map((e: any) => {
    const c = e.course || e;
    const courseProgress = c.courseProgress || e.courseProgress || null;
    const progress = e.progress ?? c.progress ?? courseProgress?.progress ?? 0;
    return {
      id:
        (e.course && (e.course.id ?? e.course._id ?? e.course.slug)) ??
        c.id ??
        c._id ??
        e.courseId ??
        e.course_id ??
        e.id ??
        e._id ??
        "",
      title: c.title || c.name || "Untitled",
      progress: Math.min(100, Math.max(0, Math.round(Number(progress) || 0))),
      boughtAt: e.enrolledAt || c.enrolledAt || c.enrolledDate || null,
      tutor: c.tutorName || c.instructor || c.author || null,
    };
  });
}

const formatDate = (iso: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

/**
 * Horizontal row of catalogue courses. Module scope so it keeps its scroll
 * position (and DOM) across dashboard re-renders.
 */
function CoursesRow({
  courses,
  loading,
  error,
  onRetry,
}: {
  courses: any[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  const scrollBy = (delta: number) => {
    containerRef.current?.scrollBy({ left: delta, behavior: "smooth" });
  };

  // Show unenrolled courses first to encourage enrolment, owned ones last.
  const displayedCourses = useMemo(
    () =>
      courses.slice().sort((a: any, b: any) => {
        const aEnrolled = !!a.isEnrolled;
        const bEnrolled = !!b.isEnrolled;
        if (aEnrolled === bEnrolled) return 0;
        return aEnrolled ? 1 : -1;
      }),
    [courses],
  );

  return (
    <section className="bg-white rounded-lg p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-base font-semibold text-gray-900">
          Available courses
        </h3>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollBy(-320)}
            aria-label="Scroll courses left"
            className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => scrollBy(320)}
            aria-label="Scroll courses right"
            className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200"
          >
            ›
          </button>
        </div>
      </div>

      <div
        ref={containerRef}
        className="flex gap-4 overflow-x-auto pb-2 scroll-smooth snap-x snap-mandatory"
      >
        {loading ? (
          <CoursesSkeleton />
        ) : error ? (
          <div className="flex items-center gap-3 text-sm text-red-600">
            Couldn&apos;t load courses.
            <button
              type="button"
              onClick={onRetry}
              className="rounded border border-red-200 px-3 py-1 text-red-700 hover:bg-red-50"
            >
              Try again
            </button>
          </div>
        ) : displayedCourses.length === 0 ? (
          <div className="text-sm text-gray-500">No courses available.</div>
        ) : (
          displayedCourses.map((course: any) => {
            const href = course.isEnrolled
              ? lmsCourseUrl(course.id)
              : coursePath(course);
            return (
              <article
                key={course.id}
                className="group relative snap-start shrink-0 w-56 sm:w-64 md:w-72 lg:w-80 rounded-lg border border-gray-200 bg-white overflow-hidden hover:shadow-md focus-within:ring-2 focus-within:ring-[#D84315] transition-shadow"
              >
                {/* Course Image (fallback to gradient if no thumbnail) */}
                {course.thumbnailUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={coverUrl(course.thumbnailUrl, 480)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    width={1280}
                    height={720}
                    className="h-32 w-full object-cover"
                  />
                ) : (
                  <div className="relative h-32 bg-linear-to-br from-[#D84315] to-[#FF6F3C] p-4">
                    <div className="flex h-full flex-col justify-end">
                      <BookOpen
                        className="h-8 w-8 text-white/30"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                )}

                {/* Course Content */}
                <div className="p-3">
                  <h4 className="mb-1 text-sm font-semibold text-gray-900 line-clamp-2 group-hover:text-[#D84315]">
                    {/* Stretched link: the whole card opens the course. */}
                    {course.isEnrolled ? (
                      <a
                        href={href}
                        className="after:absolute after:inset-0 focus:outline-none"
                      >
                        {course.title}
                      </a>
                    ) : (
                      <Link
                        href={href}
                        className="after:absolute after:inset-0 focus:outline-none"
                      >
                        {course.title}
                      </Link>
                    )}
                  </h4>
                  {course.description && (
                    <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                      {course.description}
                    </p>
                  )}
                  {course.tutorName && (
                    <p className="text-xs text-gray-500 mb-2">
                      {course.tutorName}
                    </p>
                  )}

                  {/* Price and Action */}
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-sm font-bold text-gray-900">
                      {course.isEnrolled ? "Owned" : priceLabel(course)}
                    </span>
                    <span
                      aria-hidden="true"
                      className={
                        course.isEnrolled
                          ? "text-xs font-semibold text-white bg-gray-700 rounded px-2 py-1"
                          : "text-xs font-semibold text-[#D84315] group-hover:underline"
                      }
                    >
                      {course.isEnrolled ? "Continue" : "View course"}
                    </span>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}

/**
 * `MemberDashboard` — the learner's home: courses they own, progress on them,
 * and courses they could buy next.
 */
export default function MemberDashboard() {
  const auth = useAuth();
  const token: string | null = auth.token;
  const firstName =
    auth.user?.firstName || auth.user?.name?.split(" ")[0] || "there";

  const [enrolments, setEnrolments] = useState<Enrolment[]>([]);
  const [enrolmentsLoading, setEnrolmentsLoading] = useState<boolean>(true);
  const [enrolmentsError, setEnrolmentsError] = useState<string | null>(null);

  const [coursesList, setCoursesList] = useState<any[]>([]);
  const [coursesLoading, setCoursesLoading] = useState<boolean>(true);
  const [coursesError, setCoursesError] = useState<string | null>(null);

  // Real stats only: every course owned, and how far along they are.
  const owned = enrolments.length;
  const completed = enrolments.filter((e) => e.progress >= 100).length;
  const inProgress = enrolments.filter(
    (e) => e.progress > 0 && e.progress < 100,
  ).length;

  const stats = [
    {
      title: "Courses owned",
      value: String(owned),
      icon: BookOpen,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "In progress",
      value: String(inProgress),
      icon: PlayCircle,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
    {
      title: "Completed",
      value: String(completed),
      icon: CheckCircle2,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
  ];

  const loadEnrolments = useCallback(
    async (isCurrent: () => boolean = () => true) => {
      if (!token) return;
      setEnrolmentsLoading(true);
      setEnrolmentsError(null);
      try {
        const res = await fetch("/api/enrolments/my-enrolments", {
          method: "GET",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error("Failed to load your courses");
        const data = await res.json().catch(() => null);
        if (isCurrent()) setEnrolments(normaliseEnrolments(data));
      } catch {
        if (isCurrent()) setEnrolmentsError("Failed to load your courses");
      } finally {
        if (isCurrent()) setEnrolmentsLoading(false);
      }
    },
    [token],
  );

  const loadCourses = useCallback(
    async (isCurrent: () => boolean = () => true) => {
      setCoursesLoading(true);
      setCoursesError(null);
      try {
        const res = await fetchCourses({ take: 12 }, token ?? undefined);
        if (!isCurrent()) return;
        setCoursesList((res.items || []).filter((c: any) => c.published));
      } catch {
        if (isCurrent()) setCoursesError("Failed to load courses");
      } finally {
        if (isCurrent()) setCoursesLoading(false);
      }
    },
    [token],
  );

  useEffect(() => {
    let mounted = true;
    loadEnrolments(() => mounted);
    return () => {
      mounted = false;
    };
  }, [loadEnrolments]);

  useEffect(() => {
    let mounted = true;
    loadCourses(() => mounted);
    return () => {
      mounted = false;
    };
  }, [loadCourses]);

  const enrolmentState = enrolmentsLoading
    ? "loading"
    : enrolmentsError
      ? "error"
      : "success";

  const welcome =
    owned === 0
      ? "Pick your first course to start growing."
      : inProgress > 0
        ? `Continue your Growth journey. You have ${inProgress} course${
            inProgress === 1 ? "" : "s"
          } in progress.`
        : `Continue your Growth journey. You own ${owned} course${
            owned === 1 ? "" : "s"
          }.`;

  // On phones (< sm) "Continue learning" moves to the top and the stats sit
  // in one compact row; from sm up the order is unchanged.
  return (
    <div className="flex flex-col gap-4 sm:gap-6">
      <SectionShell
        state={enrolmentState}
        minHeight="96px"
        onRetry={() => loadEnrolments()}
        errorMessage={enrolmentsError || undefined}
      >
        <WelcomeSection userName={firstName} message={welcome} />
      </SectionShell>

      <SectionShell
        state={enrolmentState}
        minHeight="80px"
        onRetry={() => loadEnrolments()}
        errorMessage={enrolmentsError || undefined}
        className="max-sm:p-2"
      >
        <StatsGrid stats={stats} />
      </SectionShell>

      <div>
        <CoursesRow
          courses={coursesList}
          loading={coursesLoading}
          error={coursesError}
          onRetry={() => loadCourses()}
        />
      </div>

      <SectionShell
        state={enrolmentState}
        minHeight="220px"
        onRetry={() => loadEnrolments()}
        errorMessage={enrolmentsError || undefined}
        className="max-sm:order-first"
      >
        <RecentCourses
          courses={enrolments.slice(0, 6).map((c) => ({
            id: c.id,
            title: c.title,
            progress: c.progress,
            boughtOn: formatDate(c.boughtAt),
            tutor: c.tutor,
          }))}
        />
      </SectionShell>

      <SectionShell state="success" minHeight="140px">
        <QuickActions />
      </SectionShell>
    </div>
  );
}
