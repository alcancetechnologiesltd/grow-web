import { CourseItem } from "./CourseItem";

interface Course {
  id: string;
  title: string;
  progress: number;
  lastAccessed: string;
  By: string;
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
      <div className="space-y-3 sm:space-y-4">
        {courses.map((course) => (
          <CourseItem key={course.id} {...course} />
        ))}
      </div>
    </div>
  );
}
