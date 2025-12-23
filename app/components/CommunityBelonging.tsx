import { Users, MessageSquare, HelpCircle, Trophy } from "lucide-react";

const communityFeatures = [
  {
    icon: Users,
    title: "Cohort-based learning",
    description: "Learn alongside peers on the same journey",
  },
  {
    icon: MessageSquare,
    title: "Peer collaboration & feedback",
    description: "Share projects and learn from each other",
  },
  {
    icon: HelpCircle,
    title: "Expert Q&A sessions",
    description: "Get your questions answered by practitioners",
  },
  {
    icon: Trophy,
    title: "AI challenges and projects",
    description: "Test your skills with real-world scenarios",
  },
];

/**
 * `CommunityBelonging` — emphasizes community aspect of learning
 * Pure presentational component
 *
 * @returns {JSX.Element} The community section
 */
export default function CommunityBelonging() {
  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-335 px-6">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-gray-900 lg:text-4xl">
            Learn Together. Grow Faster.
          </h2>
          <p className="mx-auto max-w-3xl text-lg" style={{ color: "#4A4A4A" }}>
            When you join Grow with AlcanceNG, you become part of a growing
            community of <strong>Growers</strong> — young people building skills
            for the future.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {communityFeatures.map((feature) => (
            <div
              key={feature.title}
              className="rounded-lg bg-gray-50 p-6 text-center"
            >
              <div
                className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full"
                style={{ backgroundColor: "#FFE0B2", color: "#D84315" }}
              >
                <feature.icon className="h-7 w-7" aria-hidden="true" />
              </div>
              <h3 className="mb-2 text-lg font-bold text-gray-900">
                {feature.title}
              </h3>
              <p className="text-sm" style={{ color: "#4A4A4A" }}>
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-xl font-semibold text-gray-900">
            You are not just learning — you are growing with others.
          </p>
        </div>
      </div>
    </section>
  );
}
