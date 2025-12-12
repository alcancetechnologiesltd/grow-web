"use client";

import { BookOpen, Clock, Trophy, TrendingUp } from "lucide-react";

/**
 * `MemberDashboard` — main dashboard for authenticated users showing stats and progress.
 * Keep this component presentational; fetch data upstream or via hooks.
 *
 * @returns {JSX.Element} The member dashboard UI.
 */
export default function MemberDashboard() {
  const stats = [
    {
      title: "Courses Enrolled",
      value: "12",
      icon: BookOpen,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Hours Learned",
      value: "48",
      icon: Clock,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Certificates Earned",
      value: "3",
      icon: Trophy,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
    },
    {
      title: "Current Streak",
      value: "7 days",
      icon: TrendingUp,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
  ];

  const recentCourses = [
    {
      title: "React Fundamentals",
      progress: 75,
      lastAccessed: "2 hours ago",
      instructor: "Sarah Johnson",
    },
    {
      title: "Advanced JavaScript",
      progress: 45,
      lastAccessed: "1 day ago",
      instructor: "Mike Chen",
    },
    {
      title: "UI/UX Design Principles",
      progress: 90,
      lastAccessed: "3 days ago",
      instructor: "Emma Davis",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Welcome back, John!
        </h1>
        <p className="text-gray-600">
          Continue your learning journey. You have 3 courses in progress.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  {stat.title}
                </p>
                <p className="text-2xl font-bold text-gray-900 mt-1">
                  {stat.value}
                </p>
              </div>
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Courses */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Continue Learning
        </h2>
        <div className="space-y-4">
          {recentCourses.map((course, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
            >
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{course.title}</h3>
                <p className="text-sm text-gray-600">by {course.instructor}</p>
                <p className="text-xs text-gray-500 mt-1">
                  Last accessed {course.lastAccessed}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-sm font-medium text-gray-900">
                    {course.progress}%
                  </div>
                  <div className="w-24 bg-gray-200 rounded-full h-2 mt-1">
                    <div
                      className="bg-[#D84315] h-2 rounded-full transition-all duration-300"
                      style={{ width: `${course.progress}%` }}
                    ></div>
                  </div>
                </div>
                <button className="px-4 py-2 bg-[#D84315] text-white text-sm font-medium rounded-lg hover:bg-[#BF360C] transition-colors">
                  Continue
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
            <BookOpen className="h-8 w-8 text-[#D84315] mb-2" />
            <h3 className="font-semibold text-gray-900">Browse Courses</h3>
            <p className="text-sm text-gray-600">
              Discover new learning opportunities
            </p>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
            <Trophy className="h-8 w-8 text-[#D84315] mb-2" />
            <h3 className="font-semibold text-gray-900">View Certificates</h3>
            <p className="text-sm text-gray-600">See your achievements</p>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
            <TrendingUp className="h-8 w-8 text-[#D84315] mb-2" />
            <h3 className="font-semibold text-gray-900">Learning Goals</h3>
            <p className="text-sm text-gray-600">
              Set and track your objectives
            </p>
          </button>
        </div>
      </div>
    </div>
  );
}
