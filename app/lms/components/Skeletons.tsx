import { Bone, SkeletonFrame } from "../../components/Bone";

/** Course cards grid, same shape as the "My learning" cards. */
export function CourseCardsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="overflow-hidden rounded-lg border border-gray-200 bg-white"
        >
          <div className="aspect-video w-full bg-gray-200" />
          <div className="p-4">
            <Bone className="h-5 w-3/4" />
            <Bone className="mt-3 h-2 w-full rounded-full" />
            <Bone className="mt-2 h-3 w-24" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * LMS home ("My learning") while it loads. inPage: the page already shows
 * its heading and padding, so only the course sections are drawn.
 */
export function MyLearningSkeleton({ inPage = false }: { inPage?: boolean }) {
  return (
    <SkeletonFrame
      label="Loading your courses"
      className={inPage ? "" : "mx-auto max-w-7xl px-4 py-8"}
    >
      {!inPage && (
        <>
          <Bone className="h-8 w-56" />
          <Bone className="mt-2 h-4 w-72 max-w-full" />
        </>
      )}
      <Bone className="mt-8 h-6 w-44" />
      <CourseCardsSkeleton />
      <Bone className="mt-10 h-6 w-36" />
      <Bone className="mt-2 h-4 w-64 max-w-full" />
      <CourseCardsSkeleton />
    </SkeletonFrame>
  );
}

/** Lesson player while the course loads: title bar, outline, lesson body. */
export function LessonPlayerSkeleton() {
  return (
    <SkeletonFrame
      label="Loading course"
      className="mx-auto max-w-7xl px-4 py-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Bone className="h-4 w-24" />
          <Bone className="mt-2 h-6 w-64 max-w-full" />
        </div>
        <div className="flex items-center gap-3">
          <div className="w-40">
            <Bone className="h-2 w-full rounded-full" />
            <Bone className="mt-2 h-3 w-28" />
          </div>
          <Bone className="h-9 w-9 lg:hidden" />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[280px_1fr]">
        <div className="hidden space-y-5 rounded-lg border border-gray-200 bg-white p-3 lg:block">
          {Array.from({ length: 3 }).map((_, m) => (
            <div key={m} className="space-y-2 px-2">
              <Bone className="h-3 w-32" />
              {Array.from({ length: 4 }).map((_, l) => (
                <Bone key={l} className="h-4 w-full" />
              ))}
            </div>
          ))}
        </div>
        <div className="min-w-0">
          <Bone className="h-3 w-28" />
          <Bone className="mt-2 h-8 w-3/4" />
          <div className="mt-6 aspect-video w-full rounded-lg bg-gray-200" />
          <div className="mt-6 space-y-3">
            <Bone className="h-4 w-full" />
            <Bone className="h-4 w-full" />
            <Bone className="h-4 w-5/6" />
            <Bone className="h-4 w-2/3" />
          </div>
        </div>
      </div>
    </SkeletonFrame>
  );
}
