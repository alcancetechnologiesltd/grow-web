import { Sparkles, Target, Rocket, TrendingUp } from "lucide-react";

const differentiators = [
  {
    icon: Sparkles,
    title: "AI-first curriculum, not outdated skills",
    description: "Learn the tools and techniques shaping the future of work",
  },
  {
    icon: Target,
    title: "Short, engaging, high-impact courses",
    description: "No fluff. Just practical skills you can use immediately",
  },
  {
    icon: Rocket,
    title: "Project-based learning, not theory-heavy videos",
    description: "Build real projects that demonstrate your capabilities",
  },
  {
    icon: TrendingUp,
    title: "Skills designed for income, innovation, and career growth",
    description: "Learn skills that translate directly to opportunity",
  },
];

/**
 * `ValueProposition` — explains what makes AlcanceNG different
 * Pure presentational component
 *
 * @returns {JSX.Element} The value proposition section
 */
export default function ValueProposition() {
  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-335 px-6">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-gray-900 lg:text-4xl">
            Why Grow with AlcanceNG?
          </h2>
          <p
            className="mx-auto max-w-3xl text-xl font-semibold"
            style={{ color: "#D84315" }}
          >
            This is not just another online learning platform.
          </p>
          <p
            className="mx-auto mt-4 max-w-3xl text-lg"
            style={{ color: "#4A4A4A" }}
          >
            Grow with AlcanceNG is built specifically for the{" "}
            <strong>AI generation</strong> — young people who want more than
            certificates. We focus on{" "}
            <strong>skills that work in the real world</strong>, especially in
            fast-growing digital economies.
          </p>
        </div>

        <div className="mb-10 text-center">
          <h3 className="mb-8 text-2xl font-bold text-gray-900">
            What Makes Us Different
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {differentiators.map((item) => (
            <div
              key={item.title}
              className="flex gap-4 rounded-lg bg-gray-50 p-6"
            >
              <div
                className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg"
                style={{ backgroundColor: "#FFE0B2", color: "#D84315" }}
              >
                <item.icon className="h-6 w-6" aria-hidden="true" />
              </div>
              <div>
                <h4 className="mb-2 text-lg font-bold text-gray-900">
                  {item.title}
                </h4>
                <p className="text-base" style={{ color: "#4A4A4A" }}>
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
