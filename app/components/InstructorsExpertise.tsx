import { Users, Lightbulb, MessageCircle, ArrowRight } from "lucide-react";

const SUPPORT_EMAIL =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "help@alcancetech.com";

const expertisePoints = [
  {
    icon: Users,
    title: "Industry practitioners",
    description: "Not just teachers — active professionals using AI daily",
  },
  {
    icon: Lightbulb,
    title: "Real-world experience",
    description: "Lessons from actual projects and challenges",
  },
  {
    icon: MessageCircle,
    title: "Practical, beginner-friendly teaching",
    description: "Clear explanations that make complex topics accessible",
  },
];

/**
 * `InstructorsExpertise` — highlights the quality and background of instructors
 * Pure presentational component
 *
 * @returns {JSX.Element} The instructors section
 */
export default function InstructorsExpertise() {
  return (
    <section className="bg-gray-50 py-16">
      <div className="mx-auto max-w-335 px-6">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-gray-900 lg:text-4xl">
            Learn from People Who Actually Use AI
          </h2>
          <p className="mx-auto max-w-3xl text-lg" style={{ color: "#4A4A4A" }}>
            Our instructors are not just teachers — they are{" "}
            <strong>builders, creators, engineers, and professionals</strong>{" "}
            actively using AI in their work.
          </p>
        </div>

        <div className="mb-10 grid grid-cols-1 gap-8 md:grid-cols-3">
          {expertisePoints.map((point) => (
            <div key={point.title} className="text-center">
              <div
                className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full"
                style={{ backgroundColor: "#FFE0B2", color: "#D84315" }}
              >
                <point.icon className="h-8 w-8" aria-hidden="true" />
              </div>
              <h3 className="mb-2 text-lg font-bold text-gray-900">
                {point.title}
              </h3>
              <p className="text-base" style={{ color: "#4A4A4A" }}>
                {point.description}
              </p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
              "Teaching on AlcanceNG"
            )}`}
            className="inline-flex items-center gap-2 rounded border-2 px-8 py-4 text-base font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2"
            style={{ borderColor: "#D84315", color: "#D84315" }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = "#FFF3E0";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = "transparent";
            }}
          >
            Teach on AlcanceNG
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
