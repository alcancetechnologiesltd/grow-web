"use client";

import { BookOpen, Clock, Trophy, TrendingUp } from "lucide-react";
import { WelcomeSection } from "../components/member-area/members-dashboard/WelcomeSection";
import { StatsGrid } from "../components/member-area/members-dashboard/StatsGrid";
import { fetchCourses } from "../../lib/courses-api";
import { useRef, useMemo } from "react";
import { useRouter } from "next/navigation";
import { RecentCourses } from "../components/member-area/members-dashboard/RecentCourses";
import { QuickActions } from "../components/member-area/members-dashboard/QuickActions";
import SectionShell from "../components/member-area/members-dashboard/SectionShell";
import {
  WelcomeSkeleton,
  StatsGridSkeleton,
  CoursesSkeleton,
  RecentCoursesSkeleton,
  QuickActionsSkeleton,
} from "../components/member-area/members-dashboard/Skeletons";
import { useAuth } from "../contexts/AuthContext";
import { useEffect, useState } from "react";
import { lmsCourseUrl } from "../../lib/lms";

/**
 * `MemberDashboard` — main dashboard for authenticated users showing stats and progress.
 * Keep this component presentational; fetch data upstream or via hooks.
 *
 * @returns {JSX.Element} The member dashboard UI.
 */
export default function MemberDashboard() {
  const auth = useAuth();
  const firstName =
    auth.user?.firstName || auth.user?.name?.split(" ")[0] || "User";

  const [enrolments, setEnrolments] = useState<any[]>([]);
  const [enrolmentsLoading, setEnrolmentsLoading] = useState<boolean>(true);
  const [enrolmentsError, setEnrolmentsError] = useState<string | null>(null);

  const [coursesList, setCoursesList] = useState<any[]>([]);
  const [coursesLoading, setCoursesLoading] = useState<boolean>(true);
  const [coursesError, setCoursesError] = useState<string | null>(null);

  // Derived stats from enrolments
  const coursesEnrolled = enrolments.length;
  const hoursLearned = Math.round(
    enrolments.reduce((acc, e) => acc + ((e.progress ?? 0) / 100) * 10, 0)
  );
  const certificates = enrolments.filter(
    (e) => (e.progress ?? 0) >= 100
  ).length;
  const currentStreak = (() => {
    if (enrolments.length === 0) return "0 days";
    // crude estimate: days since most recent access
    const days = enrolments
      .map((e) =>
        e.lastAccessed
          ? Math.floor(
              (Date.now() - new Date(e.lastAccessed).getTime()) / 86400000
            )
          : Infinity
      )
      .reduce((min, d) => Math.min(min, d), Infinity);
    return days === Infinity ? "0 days" : `${Math.max(0, 7 - days)} days`;
  })();

  const stats = [
    {
      title: "Courses Enrolled",
      value: String(coursesEnrolled),
      icon: BookOpen,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Hours Learned",
      value: `${hoursLearned}`,
      icon: Clock,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Certificates Earned",
      value: String(certificates),
      icon: Trophy,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
    },
    {
      title: "Current Streak",
      value: String(currentStreak),
      icon: TrendingUp,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
  ];

  const timeAgo = (iso?: string | null) => {
    if (!iso) return "Unknown";
    try {
      const then = new Date(iso).getTime();
      const diff = Date.now() - then;
      const mins = Math.floor(diff / 60000);
      if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"} ago`;
      const hours = Math.floor(mins / 60);
      if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
      const days = Math.floor(hours / 24);
      return `${days} day${days === 1 ? "" : "s"} ago`;
    } catch (e) {
      return "Unknown";
    }
  };

  function CoursesRow() {
    const { token } = auth as any;
    const containerRef = useRef<HTMLDivElement | null>(null);
    const router = useRouter();

    const scrollBy = (delta: number) => {
      if (!containerRef.current) return;
      containerRef.current.scrollBy({ left: delta, behavior: "smooth" });
    };

    const formatPrice = (course: any) => {
      const price =
        typeof course.price === "string"
          ? parseFloat(course.price)
          : course.price;
      const discountedPrice =
        typeof course.discountedPrice === "string"
          ? parseFloat(course.discountedPrice)
          : course.discountedPrice;

      if (price === 0 || price === undefined || price === null || isNaN(price))
        return "FREE";
      if (
        course.isDiscountActive &&
        discountedPrice !== undefined &&
        discountedPrice !== null &&
        !isNaN(discountedPrice)
      ) {
        return `₦${discountedPrice.toLocaleString()}`;
      }
      return `₦${price.toLocaleString()}`;
    };

    // Show unenrolled courses first to encourage enrollment, enrolled courses last
    const displayedCourses = useMemo(() => {
      return coursesList.slice().sort((a: any, b: any) => {
        const aEnrolled = !!a.isEnrolled;
        const bEnrolled = !!b.isEnrolled;
        if (aEnrolled === bEnrolled) return 0;
        return aEnrolled ? 1 : -1;
      });
    }, [coursesList]);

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
              aria-label="Previous"
              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200"
            >
              ‹
            </button>
            <button
              type="button"
              onClick={() => scrollBy(320)}
              aria-label="Next"
              className="hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200"
            >
              ›
            </button>
          </div>
        </div>

        <div
          ref={containerRef}
          className="flex gap-4 overflow-x-auto pb-2 scroll-smooth snap-x snap-mandatory"
          style={{ scrollBehavior: "smooth" }}
        >
          {coursesLoading ? (
            <CoursesSkeleton />
          ) : coursesError ? (
            <div className="text-sm text-red-600">Failed to load courses.</div>
          ) : displayedCourses.length === 0 ? (
            <div className="text-sm text-gray-500">No courses available.</div>
          ) : (
            displayedCourses.map((course: any) => (
              <div
                key={course.id}
                className="snap-start shrink-0 w-56 sm:w-64 md:w-72 lg:w-80 rounded-lg border border-gray-200 bg-white overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Course Image (fallback to gradient if no thumbnail) */}
                {course.thumbnailUrl ? (
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="h-32 w-full object-cover"
                  />
                ) : (
                  <div className="relative h-32 bg-linear-to-br from-[#D84315] to-[#FF6F3C] p-4">
                    <div className="flex h-full flex-col justify-between">
                      <div>
                        {course.isDiscountActive && (
                          <span className="inline-block rounded bg-green-500 px-2 py-1 text-xs font-semibold text-white">
                            NEW
                          </span>
                        )}
                      </div>
                      <div>
                        <BookOpen
                          className="h-8 w-8 text-white/30"
                          aria-hidden="true"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Course Content */}
                <div className="p-3">
                  <h4 className="mb-1 text-sm font-semibold text-gray-900 line-clamp-2">
                    {course.title}
                  </h4>
                  <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                    {course.description || ""}
                  </p>
                  <p className="text-xs text-gray-500 mb-2">
                    {course.tutorName || ""}
                  </p>

                  {/* Price and Action */}
                  <div className="flex items-center justify-between pt-2 border-t">
                    <span className="text-sm font-bold text-gray-900">
                      {formatPrice(course)}
                    </span>
                    <div className="flex items-center gap-2">
                      {course.isEnrolled ? (
                        <button
                          type="button"
                          onClick={() =>
                            router.push(
                              lmsCourseUrl(course.id)
                            )
                          }
                          className="text-xs font-semibold text-white bg-gray-700 rounded px-2 py-1 hover:opacity-95"
                        >
                          Continue
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => router.push(`/courses/${course.id}`)}
                          className="text-xs font-semibold text-[#D84315] hover:underline"
                        >
                          Enroll
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    );
  }

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (!auth.token) return;
      setEnrolmentsLoading(true);
      setEnrolmentsError(null);
      try {
        const res = await fetch("/api/enrolments/my-enrolments", {
          method: "GET",
          headers: { Authorization: `Bearer ${auth.token}` },
        });
        if (!res.ok) {
          setEnrolmentsError("Failed to fetch enrolments");
          return;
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
          const progress =
            e.progress ?? c.progress ?? courseProgress?.progress ?? 0;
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
            progress: Math.round(Number(progress) || 0),
            lastAccessed:
              e.enrolledAt || c.enrolledAt || c.enrolledDate || null,
            By: c.tutorName || c.instructor || c.author || "Unknown",
          };
        });

        if (mounted) setEnrolments(normalized.slice(0, 6));
      } catch (err) {
        setEnrolmentsError("Failed to load enrolments");
      } finally {
        if (mounted) setEnrolmentsLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [auth.token]);

  const reloadEnrolments = async () => {
    setEnrolmentsLoading(true);
    setEnrolmentsError(null);
    try {
      const res = await fetch("/api/enrolments/my-enrolments", {
        method: "GET",
        headers: { Authorization: `Bearer ${auth.token}` },
      });
      if (!res.ok) {
        setEnrolmentsError("Failed to fetch enrolments");
        return;
      }
      const data = await res.json().catch(() => null);
      let items: any[] = [];
      if (Array.isArray(data)) items = data;
      else if (data && Array.isArray(data.data)) items = data.data;
      else if (data && Array.isArray(data.enrolments)) items = data.enrolments;
      else if (data && data.items && Array.isArray(data.items))
        items = data.items;

      const normalized = items.map((e: any) => {
        const c = e.course || e;
        const courseProgress = c.courseProgress || e.courseProgress || null;
        const progress =
          e.progress ?? c.progress ?? courseProgress?.progress ?? 0;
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
          progress: Math.round(Number(progress) || 0),
          lastAccessed: e.enrolledAt || c.enrolledAt || c.enrolledDate || null,
          By: c.tutorName || c.instructor || c.author || "Unknown",
        };
      });

      setEnrolments(normalized.slice(0, 6));
    } catch (err) {
      setEnrolmentsError("Failed to load enrolments");
    } finally {
      setEnrolmentsLoading(false);
    }
  };

  const reloadCourses = async () => {
    setCoursesLoading(true);
    setCoursesError(null);
    try {
      const res = await fetchCourses(
        { take: 12 },
        (auth as any).token ?? undefined
      );
      setCoursesList((res.items || []).filter((c: any) => c.published));
    } catch (e) {
      setCoursesError("Failed to load courses");
    } finally {
      setCoursesLoading(false);
    }
  };

  // Fetch courses for the courses row
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setCoursesLoading(true);
      setCoursesError(null);
      try {
        const res = await fetchCourses(
          { take: 12 },
          (auth as any).token ?? undefined
        );
        if (!mounted) return;
        setCoursesList((res.items || []).filter((c: any) => c.published));
      } catch (e) {
        if (!mounted) return;
        setCoursesError("Failed to load courses");
      } finally {
        if (mounted) setCoursesLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, [auth.token]);

  return (
    <div className="space-y-6">
      {/** Message uses enrolment count so it updates when enrollments load */}
      <SectionShell
        state={
          enrolmentsLoading ? "loading" : enrolmentsError ? "error" : "success"
        }
        minHeight="96px"
        onRetry={reloadEnrolments}
        errorMessage={enrolmentsError || undefined}
      >
        <WelcomeSection
          userName={firstName}
          message={`Continue your Growth journey. You have ${
            enrolments.length
          } course${enrolments.length === 1 ? "" : "s"} in progress.`}
        />
      </SectionShell>

      <SectionShell
        state={
          enrolmentsLoading ? "loading" : enrolmentsError ? "error" : "success"
        }
        minHeight="80px"
        onRetry={reloadEnrolments}
        errorMessage={enrolmentsError || undefined}
      >
        <StatsGrid stats={stats} />
      </SectionShell>

      <div>
        <CoursesRow />
      </div>

      <SectionShell
        state={
          enrolmentsLoading ? "loading" : enrolmentsError ? "error" : "success"
        }
        minHeight="220px"
        onRetry={reloadEnrolments}
        errorMessage={enrolmentsError || undefined}
      >
        <RecentCourses
          courses={enrolments.map((c) => ({
            id: c.id,
            title: c.title,
            progress: c.progress,
            lastAccessed: timeAgo(c.lastAccessed),
            By: c.By,
          }))}
        />
      </SectionShell>

      <SectionShell state="success" minHeight="140px">
        <QuickActions />
      </SectionShell>
    </div>
  );
}
