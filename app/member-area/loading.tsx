import { Bone, SkeletonFrame } from "../components/Bone";

// Dashboard-shaped skeleton, inside the area shell (sidebar and top bar stay).
// Same order as the dashboard: on phones "Continue learning" comes first.
export default function Loading() {
  return (
    <SkeletonFrame label="Loading" className="flex flex-col gap-4 sm:gap-6">
      <div className="rounded-lg bg-white p-4 shadow-sm sm:p-6">
        <Bone className="h-7 w-64 max-w-full" />
        <Bone className="mt-3 h-4 w-80 max-w-full" />
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-lg bg-white p-2 shadow-sm sm:gap-6 sm:p-6">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="rounded-lg border border-gray-100 p-3 sm:p-6">
            <Bone className="h-6 w-10 sm:h-8" />
            <Bone className="mt-2 h-3 w-full max-w-24" />
          </div>
        ))}
      </div>

      <div className="rounded-lg bg-white p-4 shadow-sm">
        <Bone className="mb-3 h-5 w-40" />
        <div className="flex gap-4 overflow-hidden">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="w-56 shrink-0 overflow-hidden rounded-lg border border-gray-200 sm:w-64 md:w-72 lg:w-80"
            >
              <div className="h-32 bg-gray-200" />
              <div className="space-y-2 p-3">
                <Bone className="h-4 w-3/4" />
                <Bone className="h-3 w-5/6" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-lg bg-white p-4 shadow-sm max-sm:order-first sm:p-6">
        <Bone className="mb-4 h-6 w-48" />
        <div className="space-y-3 sm:space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="rounded-lg border border-gray-200 p-3 sm:p-4"
            >
              <Bone className="mb-2 h-4 w-1/2" />
              <Bone className="h-2 w-full rounded-full" />
            </div>
          ))}
        </div>
      </div>
    </SkeletonFrame>
  );
}
