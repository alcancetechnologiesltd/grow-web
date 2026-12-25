"use client";

import { useEffect, useRef, useState } from "react";
import { trackViewItem } from "../../analytics/eventTracking";
import Link from "next/link";
import {
  BookOpen,
  Clock,
  PlayCircle,
  ChevronLeft,
  ChevronDown,
  Infinity,
  ListChecks,
  User,
} from "lucide-react";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import BuyCourseLink from "../../components/BuyCourseLink";
import { lmsCourseUrl } from "@/lib/lms";
import { coverUrl } from "@/lib/image";
import {
  coursePriceUsd,
  formatUsd,
  priceLabel,
} from "@/lib/purchases-api";

type CurriculumModule = {
  title: string;
  description: string | null;
  lessons: { title: string }[];
};

type CourseDetailData = {
  id: string;
  title: string;
  slug: string;
  description: string;
  price: number;
  published: boolean;
  isEnrolled?: boolean;
  tutorId: string;
  tutorName: string;
  discountedPrice?: number;
  isDiscountActive?: boolean;
  priceUsd?: number | null;
  discountedPriceUsd?: number | null;
  categoryId?: string;
  thumbnailUrl?: string | null;
  category?: {
    id: string;
    name: string;
    slug?: string;
  };
  moduleCount?: number;
  lessonCount?: number;
  videoCount?: number;
  quizCount?: number;
  curriculum?: CurriculumModule[];
};

type Props = {
  course: CourseDetailData;
};

export default function CourseDetailClient({ course }: Props) {
  // One-time price in USD (paid in naira at checkout).
  const priceUsd = coursePriceUsd(course);

  // Analytics: this course was viewed (once per course page).
  useEffect(() => {
    trackViewItem({
      id: course.id,
      title: course.title,
      category: course.category ?? null,
      price: priceUsd,
      listPrice: course.priceUsd ?? null,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course.id]);
  const formatPrice = (): string => priceLabel(course);
  const getOriginalPrice = (): string | null =>
    priceUsd !== null && course.priceUsd != null && priceUsd < course.priceUsd
      ? formatUsd(course.priceUsd)
      : null;

  // The phone Buy bar's height, as --bottom-bar-h on <html>: the cookie
  // banner sits above it and the page ends with room for it. 0 at lg and
  // up, where the bar is hidden. Cleared when leaving the page.
  const buyBar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = buyBar.current;
    if (!bar) return;
    const root = document.documentElement;
    const set = () =>
      root.style.setProperty("--bottom-bar-h", `${bar.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(bar);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--bottom-bar-h");
    };
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      {/* Breadcrumb */}
      <div className="border-b border-gray-200 bg-white">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/courses"
            className="inline-flex items-center text-sm text-gray-600 hover:text-[#D84315] transition-colors"
          >
            <ChevronLeft className="h-4 w-4 mr-1" aria-hidden="true" />
            Back to Courses
          </Link>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Course Header */}
            <div className="rounded-lg bg-white p-6 shadow-sm mb-6">
              {/* Category Badge */}
              {course.category && (
                <span className="inline-block rounded bg-[#FFB700] px-3 py-1 text-xs font-semibold text-gray-900 mb-4">
                  {course.category.name}
                </span>
              )}

              {/* Title */}
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {course.title}
              </h1>

              {/* Description */}
              <p className="text-gray-700 leading-relaxed mb-6">
                {course.description}
              </p>

              {/* Instructor */}
              <div className="flex items-center gap-2 text-gray-600">
                <User className="h-5 w-5" aria-hidden="true" />
                <span className="text-sm">
                  By:{" "}
                  <span className="font-semibold text-gray-900">
                    {course.tutorName}
                  </span>
                </span>
              </div>
            </div>

            <Curriculum course={course} />
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              {/* Price Card */}
              <div className="rounded-lg bg-white p-6 shadow-md">
                {/* Course cover (gradient placeholder when none is set) */}
                {course.thumbnailUrl ? (
                  <img
                    src={coverUrl(course.thumbnailUrl, 960)}
                    alt={`Course cover: ${course.title}`}
                    // The page's main image: load it first, not lazily.
                    loading="eager"
                    fetchPriority="high"
                    width={960}
                    height={540}
                    className="mb-6 aspect-video w-full rounded-lg object-cover"
                  />
                ) : (
                  <div
                    className="mb-6 flex h-48 items-center justify-center rounded-lg"
                    style={{
                      background:
                        "linear-gradient(to bottom right, #D84315, #FF6F3C)",
                    }}
                  >
                    <BookOpen
                      className="h-16 w-16 text-white/30"
                      aria-hidden="true"
                    />
                  </div>
                )}

                {/* Pricing */}
                <div className="mb-6">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-gray-900">
                      {formatPrice()}
                    </span>
                    {getOriginalPrice() && (
                      <span className="text-lg text-gray-500 line-through">
                        {getOriginalPrice()}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-gray-600">
                    {priceUsd === null
                      ? "This course isn't on sale yet."
                      : priceUsd === 0
                        ? "Free to start, yours to keep."
                        : "One-time payment. The course is yours for good; nothing renews."}
                  </p>
                </div>

                {/* CTA Button */}
                <CourseCta course={course} priceUsd={priceUsd} />

                {/* Course Info */}
                <div className="mt-6 space-y-3 border-t border-gray-200 pt-6">
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <BookOpen className="h-5 w-5" aria-hidden="true" />
                    <span>
                      {plural(course.moduleCount ?? 0, "module")} ·{" "}
                      {plural(course.lessonCount ?? 0, "lesson")}
                    </span>
                  </div>
                  {(course.videoCount ?? 0) > 0 && (
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <PlayCircle className="h-5 w-5" aria-hidden="true" />
                      <span>{plural(course.videoCount ?? 0, "video lesson")}</span>
                    </div>
                  )}
                  {(course.quizCount ?? 0) > 0 && (
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <ListChecks className="h-5 w-5" aria-hidden="true" />
                      <span>{plural(course.quizCount ?? 0, "quiz", "quizzes")}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Infinity className="h-5 w-5" aria-hidden="true" />
                    <span>Lifetime access, pay once</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                    <span>Self-paced learning</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600">
                    <User className="h-5 w-5" aria-hidden="true" />
                    <span>Expert instruction</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
      {/* Room under the footer for the phone Buy bar. */}
      <div aria-hidden="true" className="h-(--bottom-bar-h,5rem) bg-gray-900 lg:hidden" />

      {/* Phones and tablets: the price card comes after the curriculum, so
          price and Buy stay on screen in a bar at the bottom. */}
      <div
        ref={buyBar}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-[0_-4px_12px_rgba(0,0,0,0.08)] lg:hidden print:hidden"
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-bold text-gray-900">
                {formatPrice()}
              </span>
              {getOriginalPrice() && (
                <span className="text-sm text-gray-500 line-through">
                  <span className="sr-only">Was </span>
                  {getOriginalPrice()}
                </span>
              )}
            </div>
            <p className="truncate text-xs text-gray-600">
              {priceUsd === null
                ? "Not on sale yet"
                : course.isEnrolled
                  ? "You own this course"
                  : priceUsd === 0
                    ? "Free to start"
                    : "One-time payment"}
            </p>
          </div>
          <div className="shrink-0">
            <CourseCta course={course} priceUsd={priceUsd} compact />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * The course's call to action: Continue when owned, Coming soon when not on
 * sale, otherwise Buy (BuyCourseLink, with its sign-up and analytics). Used
 * by the price card and, compact, by the phone Buy bar.
 */
function CourseCta({
  course,
  priceUsd,
  compact = false,
}: {
  course: CourseDetailData;
  priceUsd: number | null;
  compact?: boolean;
}) {
  const size = compact
    ? "inline-flex min-h-11 items-center justify-center px-5 py-2 text-sm"
    : "block w-full px-6 py-3 text-base";
  if (course.isEnrolled) {
    return (
      <a
        href={lmsCourseUrl(course.id)}
        className={`${size} rounded bg-gray-700 text-center font-bold text-white transition-colors hover:opacity-95 focus:outline-none focus:ring-2 focus:ring-gray-700 focus:ring-offset-2`}
        aria-label={`Continue ${course.title}`}
      >
        {compact ? "Continue" : "Continue learning"}
      </a>
    );
  }
  if (priceUsd === null) {
    return (
      <p
        className={`${size} rounded bg-gray-100 text-center font-bold text-gray-500`}
      >
        Coming soon
      </p>
    );
  }
  return (
    <BuyCourseLink
      courseId={course.id}
      ariaLabel={
        compact
          ? `${priceUsd === 0 ? "Start free course" : "Buy course"}: ${course.title}`
          : undefined
      }
      className={`${size} rounded bg-[#D84315] text-center font-bold text-white transition-colors hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2`}
    >
      {priceUsd === 0
        ? compact
          ? "Start free"
          : "Start free course"
        : compact
          ? "Buy course"
          : `Buy course · ${formatUsd(priceUsd)}`}
    </BuyCourseLink>
  );
}

const plural = (n: number, one: string, many = `${one}s`) =>
  `${n.toLocaleString()} ${n === 1 ? one : many}`;

/**
 * What the course covers: every module with its summary and lesson titles.
 * Titles only; the lessons themselves open in the LMS after purchase.
 */
function Curriculum({ course }: { course: CourseDetailData }) {
  const modules = course.curriculum ?? [];
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  if (modules.length === 0) return null;
  const allOpen = open.size === modules.length;
  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <section
      aria-labelledby="curriculum-heading"
      className="rounded-lg bg-white p-6 shadow-sm"
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="curriculum-heading"
            className="flex items-center gap-2 text-2xl font-bold text-gray-900"
          >
            <BookOpen className="h-6 w-6 text-[#D84315]" aria-hidden="true" />
            What you&apos;ll learn
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            {plural(course.moduleCount ?? modules.length, "module")} ·{" "}
            {plural(course.lessonCount ?? 0, "lesson")}
            {(course.videoCount ?? 0) > 0 &&
              ` · ${plural(course.videoCount ?? 0, "video")}`}
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setOpen(allOpen ? new Set() : new Set(modules.map((_, i) => i)))
          }
          className="text-sm font-medium text-[#D84315] hover:underline"
        >
          {allOpen ? "Collapse all" : "Expand all"}
        </button>
      </div>

      <ol className="divide-y divide-gray-200 rounded-lg border border-gray-200">
        {modules.map((m, i) => {
          const isOpen = open.has(i);
          const panelId = `module-${i}`;
          return (
            <li key={i}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(i)}
                className="flex w-full items-start gap-3 p-4 text-left hover:bg-gray-50"
              >
                <span className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#FFF3E0] text-sm font-semibold text-[#D84315]">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-gray-900">
                    {m.title.replace(/^Module\s+\d+:\s*/i, "")}
                  </span>
                  <span className="mt-0.5 block text-xs text-gray-500">
                    {plural(m.lessons.length, "lesson")}
                  </span>
                </span>
                <ChevronDown
                  className={`mt-1 h-5 w-5 shrink-0 text-gray-500 transition-transform ${
                    isOpen ? "rotate-180 text-[#D84315]" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div id={panelId} className="px-4 pb-4 pl-14">
                  {m.description && (
                    <p className="mb-3 text-sm leading-relaxed text-gray-700">
                      {m.description}
                    </p>
                  )}
                  {m.lessons.length > 0 && (
                    <ul className="space-y-1.5">
                      {m.lessons.map((l, j) => (
                        <li
                          key={j}
                          className="flex gap-2 text-sm text-gray-600"
                        >
                          <span className="w-5 shrink-0 text-right tabular-nums text-gray-500">
                            {j + 1}.
                          </span>
                          <span>{l.title}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
