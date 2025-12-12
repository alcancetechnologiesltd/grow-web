"use client";

import { Trophy, Target, TrendingUp, Award, Clock } from "lucide-react";

/**
 * `ProgressPage` — shows learning progress, weekly and monthly stats and achievements.
 * This view is presentational; prefer fetching analytics data via appropriate hooks.
 *
 * @returns {JSX.Element} The learning progress page.
 */
export default function ProgressPage() {
  const achievements = [
    {
      title: "First Course Completed",
      description: "Completed your first course",
      icon: Trophy,
      earned: true,
      date: "2024-01-15",
    },
    {
      title: "Week Warrior",
      description: "7 days learning streak",
      icon: Target,
      earned: true,
      date: "2024-01-20",
    },
    {
      title: "Month Master",
      description: "30 days learning streak",
      icon: Award,
      earned: false,
      progress: 15,
    },
    {
      title: "Speed Learner",
      description: "Complete 5 courses in a month",
      icon: TrendingUp,
      earned: false,
      progress: 3,
    },
  ];

  const weeklyProgress = [
    { day: "Mon", hours: 2.5 },
    { day: "Tue", hours: 1.8 },
    { day: "Wed", hours: 3.2 },
    { day: "Thu", hours: 2.1 },
    { day: "Fri", hours: 4.0 },
    { day: "Sat", hours: 1.5 },
    { day: "Sun", hours: 2.8 },
  ];

  const monthlyStats = [
    { month: "Jan", courses: 2, hours: 24 },
    { month: "Feb", courses: 3, hours: 32 },
    { month: "Mar", courses: 1, hours: 18 },
    { month: "Apr", courses: 4, hours: 45 },
    { month: "May", courses: 2, hours: 28 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Learning Progress</h1>
        <p className="text-gray-600">
          Track your achievements and learning journey
        </p>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-100 rounded-lg">
              <Trophy className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Courses</p>
              <p className="text-2xl font-bold text-gray-900">12</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-100 rounded-lg">
              <Clock className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Hours Learned</p>
              <p className="text-2xl font-bold text-gray-900">147</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Award className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Certificates</p>
              <p className="text-2xl font-bold text-gray-900">3</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-100 rounded-lg">
              <Target className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">
                Current Streak
              </p>
              <p className="text-2xl font-bold text-gray-900">7 days</p>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Progress Chart */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Weekly Learning Hours
        </h2>
        <div className="flex items-end gap-2 h-32">
          {weeklyProgress.map((day, index) => (
            <div
              key={index}
              className="flex-1 flex flex-col items-center gap-2"
            >
              <div
                className="w-full bg-[#D84315] rounded-t transition-all duration-300 hover:bg-[#BF360C]"
                style={{ height: `${(day.hours / 4) * 100}%` }}
              ></div>
              <span className="text-xs text-gray-600">{day.day}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600">
            Total this week: <span className="font-semibold">18.9 hours</span>
          </p>
        </div>
      </div>

      {/* Monthly Progress */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">
          Monthly Progress
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-semibold text-gray-900">
                  Month
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">
                  Courses Completed
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">
                  Hours Learned
                </th>
                <th className="text-left py-3 px-4 font-semibold text-gray-900">
                  Avg. Daily
                </th>
              </tr>
            </thead>
            <tbody>
              {monthlyStats.map((stat, index) => (
                <tr key={index} className="border-b border-gray-100">
                  <td className="py-3 px-4 font-medium">{stat.month} 2024</td>
                  <td className="py-3 px-4">{stat.courses}</td>
                  <td className="py-3 px-4">{stat.hours}h</td>
                  <td className="py-3 px-4">{(stat.hours / 30).toFixed(1)}h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Achievements */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Achievements</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((achievement, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border-2 transition-all ${
                achievement.earned
                  ? "border-[#D84315] bg-orange-50"
                  : "border-gray-200 bg-gray-50"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`p-2 rounded-lg ${
                    achievement.earned ? "bg-[#D84315]" : "bg-gray-300"
                  }`}
                >
                  <achievement.icon
                    className={`h-5 w-5 ${
                      achievement.earned ? "text-white" : "text-gray-500"
                    }`}
                  />
                </div>
                <div className="flex-1">
                  <h3
                    className={`font-semibold ${
                      achievement.earned ? "text-gray-900" : "text-gray-500"
                    }`}
                  >
                    {achievement.title}
                  </h3>
                  <p
                    className={`text-sm ${
                      achievement.earned ? "text-gray-600" : "text-gray-400"
                    }`}
                  >
                    {achievement.description}
                  </p>
                  {achievement.earned && achievement.date && (
                    <p className="text-xs text-[#D84315] mt-1">
                      Earned on{" "}
                      {new Date(achievement.date).toLocaleDateString()}
                    </p>
                  )}
                  {!achievement.earned &&
                    achievement.progress !== undefined && (
                      <div className="mt-2">
                        <div className="flex justify-between text-xs text-gray-500 mb-1">
                          <span>Progress</span>
                          <span>{achievement.progress}/30</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-[#D84315] h-2 rounded-full transition-all duration-300"
                            style={{
                              width: `${(achievement.progress / 30) * 100}%`,
                            }}
                          ></div>
                        </div>
                      </div>
                    )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
