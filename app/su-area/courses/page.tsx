import React from "react";
import { BookOpen } from "lucide-react";

export default function SuCoursesPage() {
  const courses = [
    {
      id: "c1",
      title: "React Fundamentals",
      author: "Sarah Johnson",
      enrolled: 124,
    },
    {
      id: "c2",
      title: "Advanced JavaScript",
      author: "Mike Chen",
      enrolled: 98,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <BookOpen className="h-6 w-6 text-gray-700" />
        <h1 className="text-xl font-bold">Courses</h1>
      </div>

      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex justify-between items-center mb-4">
          <div className="text-sm text-gray-600">Manage platform courses</div>
          <div>
            <button className="px-3 py-2 bg-[#0d9488] text-white rounded">
              New Course
            </button>
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-gray-600">
              <th className="py-2">Title</th>
              <th className="py-2">Author</th>
              <th className="py-2">Enrolled</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c.id} className="border-t">
                <td className="py-3">{c.title}</td>
                <td className="py-3 text-gray-500">{c.author}</td>
                <td className="py-3">{c.enrolled}</td>
                <td className="py-3">
                  <button className="px-3 py-1 text-sm border rounded">
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
