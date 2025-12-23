"use client";

import { BookOpen, Clock, Trophy, TrendingUp } from "lucide-react";
import { WelcomeSection } from "../components/member-area/members-dashboard/WelcomeSection";
import { StatsGrid } from "../components/member-area/members-dashboard/StatsGrid";
import { RecentCourses } from "../components/member-area/members-dashboard/RecentCourses";
import { QuickActions } from "../components/member-area/members-dashboard/QuickActions";
import { useAuth } from "../contexts/AuthContext";

/**
 * `MemberDashboard` — main dashboard for authenticated users showing stats and progress.
 * Keep this component presentational; fetch data upstream or via hooks.
 *
 * @returns {JSX.Element} The member dashboard UI.
 */
export default function MemberDashboard() {
  const auth = useAuth();
  const firstName =
    auth.user?.firstName || auth.user?.name?.split(" ")[0] || "User";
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
      <WelcomeSection
        userName={firstName}
        message="Continue your learning journey. You have 3 courses in progress."
      />
      <StatsGrid stats={stats} />
      <RecentCourses courses={recentCourses} />
      <QuickActions />
    </div>
  );
}
