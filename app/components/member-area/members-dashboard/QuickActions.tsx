import Link from "next/link";
import { BarChart3, BookOpen, Trophy } from "lucide-react";

const actions = [
  {
    icon: BookOpen,
    title: "Browse Courses",
    description: "Discover new learning opportunities",
    href: "/courses",
  },
  {
    icon: BarChart3,
    title: "View Progress",
    description: "See how far you are in each course",
    href: "/member-area/progress",
  },
  {
    icon: Trophy,
    title: "Certificates",
    description: "Finished courses will earn a certificate",
    href: "/member-area/certificates",
  },
];

export function QuickActions() {
  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Quick Actions</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-[#D84315]"
          >
            <action.icon
              className="h-8 w-8 text-[#D84315] mb-2"
              aria-hidden="true"
            />
            <h3 className="font-semibold text-gray-900">{action.title}</h3>
            <p className="text-sm text-gray-600">{action.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
