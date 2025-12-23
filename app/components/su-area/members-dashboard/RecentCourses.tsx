import React from "react";

interface Course {
  title: string;
  progress: number;
  lastAccessed?: string;
  instructor?: string;
}

interface RecentCoursesProps {
  courses?: Course[];
}

export function RecentCourses({ courses }: RecentCoursesProps) {
  const recent = courses ?? [
    { title: "Intro to Design", progress: 80 },
    { title: "React Basics", progress: 45 },
    { title: "Advanced CSS", progress: 20 },
  ];

  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h4 className="font-semibold text-gray-900 mb-2">Recent Courses</h4>
      <div className="space-y-3">
        {recent.map((c, i) => (
          <div key={i} className="flex items-center justify-between gap-4">
            <div className="flex-1">
              <p className="font-medium">{c.title}</p>
              <p className="text-xs text-gray-500">
                {c.instructor && <>{c.instructor} • </>}
                {c.lastAccessed}
              </p>
              <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-[#0d9488] transition-all"
                  style={{ width: `${c.progress}%` }}
                />
              </div>
            </div>

            <div className="shrink-0">
              <button className="px-3 py-1 bg-[#0d9488] text-white rounded">
                Resume
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default RecentCourses;
