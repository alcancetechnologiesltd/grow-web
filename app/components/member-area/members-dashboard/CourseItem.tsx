import Link from "next/link";
import { lmsCourseUrl } from "../../../../lib/lms";

interface CourseItemProps {
  id: string;
  title: string;
  progress: number;
  boughtOn: string | null;
  tutor: string | null;
}

export function CourseItem({
  id,
  title,
  progress,
  boughtOn,
  tutor,
}: CourseItemProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between p-3 sm:p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors gap-3 sm:gap-4">
      <div className="flex-1 min-w-0">
        <h3 className="font-semibold text-gray-900 text-sm sm:text-base truncate">
          {title}
        </h3>
        {tutor && (
          <p className="text-xs sm:text-sm text-gray-600">by {tutor}</p>
        )}
        {boughtOn && (
          <p className="text-xs text-gray-500 mt-1">Bought {boughtOn}</p>
        )}
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 w-full sm:w-auto">
        <div className="flex items-center gap-3 sm:gap-4 flex-1 sm:flex-initial">
          <div className="flex-1 sm:flex-initial sm:text-right">
            <div className="text-xs sm:text-sm font-medium text-gray-900">
              {progress}%
            </div>
            <div
              className="w-full sm:w-20 md:w-24 bg-gray-200 rounded-full h-1.5 sm:h-2 mt-1"
              aria-hidden="true"
            >
              <div
                className="bg-[#D84315] h-1.5 sm:h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              ></div>
            </div>
          </div>
          <Link
            href={lmsCourseUrl(id)}
            className="px-3 sm:px-4 py-1.5 sm:py-2 bg-[#D84315] text-white text-xs sm:text-sm font-medium rounded-md sm:rounded-lg hover:bg-[#BF360C] transition-colors whitespace-nowrap"
          >
            Continue<span className="sr-only"> {title}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
