"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, Menu } from "lucide-react";

/**
 * Phones and tablets: Previous, Lessons and Next stay on screen at the
 * bottom, with course progress. Hidden at lg and up.
 */
export default function MobileLessonBar({
  label,
  progress,
  lessonsOpen,
  onLessons,
  onPrevious,
  next,
}: {
  label: string;
  progress: number;
  lessonsOpen: boolean;
  onLessons: (e: React.MouseEvent<HTMLElement>) => void;
  onPrevious?: () => void;
  next?: { label: string; onClick: () => void };
}) {
  // The bar's height, as --bottom-bar-h on <html>: the cookie banner sits
  // above it and the page ends with room for it. 0 at lg and up, where the
  // bar is hidden. Cleared when leaving the page.
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const root = document.documentElement;
    const set = () =>
      root.style.setProperty("--bottom-bar-h", `${el.offsetHeight}px`);
    set();
    const ro = new ResizeObserver(set);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--bottom-bar-h");
    };
  }, []);

  const pct = Math.round(progress);
  const side =
    "inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded px-3 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div
      ref={bar}
      className="fixed inset-x-0 bottom-0 z-20 border-t border-gray-200 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_12px_rgba(0,0,0,0.08)] lg:hidden print:hidden"
    >
      <div
        role="progressbar"
        aria-label="Course progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-1 bg-gray-200"
      >
        <div className="h-1 bg-[#D84315]" style={{ width: `${pct}%` }} />
      </div>
      <nav
        aria-label="Lesson navigation"
        className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-2 py-1.5"
      >
        <button
          type="button"
          onClick={onPrevious}
          disabled={!onPrevious}
          aria-label="Previous lesson"
          className={`${side} text-gray-700 hover:bg-gray-100`}
        >
          <ArrowLeft className="h-4 w-4" aria-hidden />
          <span className="hidden sm:inline">Previous</span>
        </button>
        <button
          type="button"
          onClick={onLessons}
          aria-label={`Lessons, ${label}, ${pct}% complete`}
          aria-expanded={lessonsOpen}
          aria-controls="lms-lessons-drawer"
          className="inline-flex min-h-11 min-w-0 flex-1 items-center justify-center gap-2 rounded border border-gray-300 px-3 py-1 text-sm text-gray-800 hover:bg-gray-50"
        >
          <Menu className="h-4 w-4 shrink-0" aria-hidden />
          <span className="flex min-w-0 flex-col items-start leading-tight">
            <span className="font-medium">Lessons</span>
            <span className="max-w-full truncate text-xs text-gray-500">
              {label} · {pct}%
            </span>
          </span>
        </button>
        <button
          type="button"
          onClick={next?.onClick}
          disabled={!next}
          aria-label={
            next?.label === "Project" ? "Go to final project" : "Next lesson"
          }
          className={`${side} bg-[#D84315] text-white hover:bg-[#BF360C] disabled:hover:bg-[#D84315]`}
        >
          <span>{next?.label ?? "Next"}</span>
          <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
      </nav>
    </div>
  );
}
