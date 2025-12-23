import Link from "next/link";
import { Workflow, Search, Video, MessageSquare } from "lucide-react";
import PathsOverlayClient from "./PathsOverlayClient";

export const metadata = {
  title: "AI Skill Paths — Grow with AlcanceNG",
  description:
    "Choose a guided learning path: Student, Creator, Business, or Builder — each designed to get you job-ready with practical AI skills.",
  openGraph: {
    title: "AI Skill Paths — Grow with AlcanceNG",
    description:
      "Guided learning paths to build practical AI skills that translate to opportunities.",
    images: [{ url: "/og-home.svg", width: 1200, height: 630 }],
  },
};

const paths = [
  {
    id: "student",
    title: "Student AI Path",
    href: "/paths/student",
    description:
      "AI Research Assistant → Prompt Engineering → AI Career Accelerator",
    icon: Search,
  },
  {
    id: "creator",
    title: "Creator AI Path",
    href: "/paths/creator",
    description:
      "AI Content Creation → AI Automation → Monetization Strategies",
    icon: Video,
  },
  {
    id: "business",
    title: "Business AI Path",
    href: "/paths/business",
    description: "AI Chatbots → AI Automation → AI for Business & Freelancing",
    icon: Workflow,
  },
  {
    id: "builder",
    title: "Builder AI Path",
    href: "/paths/builder",
    description: "No-Code AI Apps → AI Automation → Advanced AI Tools",
    icon: MessageSquare,
  },
];

export default function PathsPage() {
  return (
    <main className="bg-white py-16 min-h-screen">
      <PathsOverlayClient />
      <div className="mx-auto max-w-335 px-6">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="mb-6 text-3xl font-bold text-gray-900">
                AI Skill Paths
              </h1>
              <p className="mb-8 text-lg" style={{ color: "#4A4A4A" }}>
                Choose a path that matches your goals and grow step-by-step with
                practical, project-based learning.
              </p>
            </div>

            <div className="sm:ml-6">
              <Link
                href="/"
                className="inline-flex items-center rounded px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
              >
                Home
              </Link>
            </div>
          </div>

          <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {paths.map((p) => {
              const Icon = p.icon;
              return (
                <li key={p.id}>
                  <Link
                    href={`/paths/${p.id}`}
                    className="group block rounded-lg bg-white p-4 sm:p-6 shadow-sm transition-transform hover:shadow-lg hover:-translate-y-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D84315] focus-visible:ring-offset-2"
                    aria-label={`Explore ${p.title}`}
                    aria-describedby={`desc-${p.id}`}
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-md bg-[#FFF3E0] text-[#D84315]">
                        <Icon
                          className="h-5 w-5 sm:h-6 sm:w-6"
                          aria-hidden="true"
                        />
                      </div>

                      <div className="min-w-0">
                        <h2 className="text-base sm:text-lg font-bold text-gray-900">
                          {p.title}
                        </h2>
                        <p
                          id={`desc-${p.id}`}
                          className="mt-2 text-sm text-gray-600"
                        >
                          {p.description}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <span className="text-sm font-semibold text-[#D84315]">
                        Explore →
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </main>
  );
}
