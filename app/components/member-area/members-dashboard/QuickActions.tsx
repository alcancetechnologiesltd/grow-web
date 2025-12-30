"use client";

import { BookOpen, Trophy, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";

export function QuickActions() {
  const router = useRouter();

  const actions = [
    {
      icon: BookOpen,
      title: "Browse Courses",
      description: "Discover new learning opportunities",
      onClick: () => router.push("/courses"),
    },
    {
      icon: Trophy,
      title: "View Certificates",
      description: "See your achievements",
      onClick: () => router.push("/member-area/certificates"),
    },
    {
      icon: TrendingUp,
      title: "Learning Goals",
      description: "Set and track your objectives",
      onClick: () => router.push("/member-area/progress"),
    },
  ];

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {actions.map((action, index) => (
          <button
            key={index}
            onClick={action.onClick}
            className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left"
          >
            <action.icon className="h-8 w-8 text-[#D84315] mb-2" />
            <h3 className="font-semibold text-gray-900">{action.title}</h3>
            <p className="text-sm text-gray-600">{action.description}</p>
          </button>
        ))}
      </div>
    </div>
  );
}
