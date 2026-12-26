import { Bone, SkeletonFrame } from "../components/Bone";

/** One course card, same shape as the catalogue cards. */
function CardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-lg bg-white shadow-sm">
      <div className="aspect-video bg-gray-200" />
      <div className="flex flex-1 flex-col p-5">
        <Bone className="mb-3 h-5 w-3/4" />
        <Bone className="mb-2 h-3 w-full" />
        <Bone className="mb-4 h-3 w-5/6" />
        <div className="mb-4 flex gap-4">
          <Bone className="h-3 w-16" />
          <Bone className="h-3 w-16" />
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-gray-200 pt-4">
          <Bone className="h-6 w-20" />
          <Bone className="h-9 w-24" />
        </div>
      </div>
    </div>
  );
}

/** Catalogue (/courses) while its data loads. Header is rendered by the caller. */
export function CatalogueSkeleton() {
  return (
    <SkeletonFrame label="Loading courses">
      <div className="border-b border-gray-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-8 lg:px-8">
          <Bone className="h-8 w-64 sm:h-10 sm:w-96" />
          <Bone className="mt-3 hidden h-5 w-80 sm:block" />
        </div>
      </div>

      {/* Phones and tablets: search and category chips */}
      <div className="border-b border-gray-200 bg-white lg:hidden">
        <div className="mx-auto max-w-7xl px-4 pt-3 sm:px-6">
          <Bone className="h-11 w-full rounded-full" />
        </div>
        <div className="flex gap-2 overflow-hidden px-4 py-3 sm:px-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <Bone key={i} className="h-9 w-24 shrink-0 rounded-full" />
          ))}
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-8 lg:px-8">
        <div className="lg:grid lg:grid-cols-4 lg:gap-8">
          <div className="hidden lg:col-span-1 lg:block">
            <div className="rounded-lg bg-white p-6 shadow-sm">
              <Bone className="mb-6 h-6 w-28" />
              <Bone className="mb-6 h-10 w-full" />
              <div className="space-y-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Bone key={i} className="h-8 w-full" />
                ))}
              </div>
            </div>
          </div>
          <div className="lg:col-span-3">
            <Bone className="mb-4 h-4 w-40 sm:mb-6" />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </SkeletonFrame>
  );
}

/** Course page (/courses/[slug]) while it loads. Header is rendered by the caller. */
export function CourseDetailSkeleton() {
  return (
    <SkeletonFrame label="Loading course">
      <div className="border-b border-gray-200 bg-white">
        <div className="container mx-auto flex items-center gap-2 px-4 py-4">
          <Bone className="h-4 w-16" />
          <Bone className="h-4 w-24" />
          <Bone className="h-4 w-40" />
        </div>
      </div>
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="mb-6 rounded-lg bg-white p-6 shadow-sm">
              <Bone className="mb-4 h-6 w-28" />
              <Bone className="mb-4 h-9 w-4/5" />
              <Bone className="mb-2 h-4 w-full" />
              <Bone className="mb-2 h-4 w-full" />
              <Bone className="mb-6 h-4 w-2/3" />
              <Bone className="h-4 w-48" />
            </div>
            <div className="rounded-lg bg-white p-6 shadow-sm">
              <Bone className="mb-4 h-7 w-48" />
              <div className="divide-y divide-gray-200 rounded-lg border border-gray-200">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-start gap-3 p-4">
                    <Bone className="h-7 w-7 shrink-0 rounded-full" />
                    <div className="flex-1">
                      <Bone className="h-4 w-2/3" />
                      <Bone className="mt-2 h-3 w-24" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="lg:col-span-1">
            <div className="rounded-lg bg-white p-6 shadow-md">
              <div className="mb-6 aspect-video w-full rounded-lg bg-gray-200" />
              <Bone className="mb-3 h-9 w-32" />
              <Bone className="mb-6 h-4 w-48" />
              <Bone className="h-12 w-full" />
              <div className="mt-6 space-y-3 border-t border-gray-200 pt-6">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Bone key={i} className="h-4 w-3/4" />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </SkeletonFrame>
  );
}
