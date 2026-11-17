import Link from "next/link";
import { CourseItem } from "./CourseItem";

interface Course {
  id: string;
  title: string;
  progress: number;
  /** Formatted purchase date, or null when unknown. */
  boughtOn: string | null;
  tutor: string | null;
}

interface RecentCoursesProps {
  courses: Course[];
}

export function RecentCourses({ courses }: RecentCoursesProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-4 sm:p-6">
      <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4">
        Continue Learning
      </h2>
      {courses.length === 0 ? (
        <div className="rounded-lg border border-dashed border-gray-300 p-6 text-center">
          <p className="font-medium text-gray-900">No courses yet</p>
          <p className="mt-1 text-sm text-gray-600">
            Buy a course once and keep it for good.
          </p>
          <Link
            href="/courses"
            className="mt-4 inline-block rounded-lg bg-[#D84315] px-4 py-2 text-sm font-medium text-white hover:bg-[#BF360C]"
          >
            Browse courses
          </Link>
        </div>
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {courses.map((course) => (
            <CourseItem key={course.id} {...course} />
          ))}
        </div>
      )}
    </div>
  );
}
