import {
  GraduationCap,
  Video,
  Briefcase,
  Wrench,
  ArrowRight,
} from "lucide-react";

const paths = [
  {
    icon: GraduationCap,
    title: "Student AI Path",
    description:
      "AI Research Assistant → Prompt Engineering → AI Career Accelerator",
    bgColor: "#FFE0B2",
    iconColor: "#D84315",
  },
  {
    icon: Video,
    title: "Creator AI Path",
    description:
      "AI Content Creation → AI Automation → Monetization Strategies",
    bgColor: "#FFECB3",
    iconColor: "#E65100",
  },
  {
    icon: Briefcase,
    title: "Business AI Path",
    description: "AI Chatbots → AI Automation → AI for Business & Freelancing",
    bgColor: "#FFCCBC",
    iconColor: "#BF360C",
  },
  {
    icon: Wrench,
    title: "Builder AI Path",
    description: "No-Code AI Apps → AI Automation → Advanced AI Tools",
    bgColor: "#FFE0B2",
    iconColor: "#D84315",
  },
];

/**
 * `LearningPaths` — displays guided learning paths for different user goals
 * Pure presentational component
 *
 * @returns {JSX.Element} The learning paths section
 */
export default function LearningPaths() {
  return (
    <section className="bg-gray-50 py-16">
      <div className="mx-auto max-w-335 px-6">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-gray-900 lg:text-4xl">
            Choose a Path. Grow Step by Step.
          </h2>
          <p className="mx-auto max-w-2xl text-lg" style={{ color: "#4A4A4A" }}>
            No confusion. Just clear direction.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {paths.map((path) => (
            <div
              key={path.title}
              className="group rounded-lg bg-white p-8 shadow-sm transition-all hover:shadow-lg"
            >
              <div className="mb-4 flex items-start justify-between">
                <div
                  className="flex h-14 w-14 items-center justify-center rounded-lg"
                  style={{
                    backgroundColor: path.bgColor,
                    color: path.iconColor,
                  }}
                >
                  <path.icon className="h-7 w-7" aria-hidden="true" />
                </div>
                <ArrowRight
                  className="h-6 w-6 text-gray-400 transition-transform group-hover:translate-x-1"
                  style={{ color: path.iconColor }}
                  aria-hidden="true"
                />
              </div>
              <h3 className="mb-3 text-xl font-bold text-gray-900">
                {path.title}
              </h3>
              <p className="text-base" style={{ color: "#4A4A4A" }}>
                {path.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <button
            type="button"
            className="rounded px-8 py-4 text-base font-medium text-white transition-all focus:outline-none focus:ring-2 focus:ring-offset-2"
            style={{ backgroundColor: "#D84315" }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.backgroundColor = "#BF360C")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.backgroundColor = "#D84315")
            }
          >
            Explore Learning Paths
          </button>
        </div>
      </div>
    </section>
  );
}
