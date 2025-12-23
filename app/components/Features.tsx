import { Users, Award, Infinity, Globe } from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Growing Community",
    description:
      "Join learners from Africa and around the world building skills for the AI generation.",
  },
  {
    icon: Award,
    title: "Industry Practitioners",
    description:
      "Learn from builders, creators, and professionals actively using AI in their work.",
  },
  {
    icon: Infinity,
    title: "Real-World Skills",
    description:
      "AI-first curriculum with project-based learning. Skills designed for income, innovation, and career growth.",
  },
  {
    icon: Globe,
    title: "Built for the Future",
    description:
      "Career-focused, AI-powered learning model. Built for today. Designed for tomorrow.",
  },
];

/**
 * `Features` — presentational section showing platform highlights.
 * Pure UI component; avoid side-effects here.
 *
 * @returns {JSX.Element} The features/metrics section.
 */
export default function Features() {
  return (
    <section
      className="py-16"
      style={{ backgroundColor: "#D84315" }}
      aria-label="Platform features and statistics"
    >
      <div className="mx-auto max-w-335 px-6">
        <div className="mb-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-3">
            Trusted by a Growing Community of Future Builders
          </h2>
          <p className="text-lg text-white/90">
            Built for today. Designed for the future.
          </p>
        </div>
        <ul className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <li key={feature.title} className="text-center text-white">
              <div className="mb-4 flex justify-center" aria-hidden="true">
                <feature.icon className="h-12 w-12" />
              </div>
              <h3 className="mb-2 text-xl font-bold">{feature.title}</h3>
              <p className="text-sm">{feature.description}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
