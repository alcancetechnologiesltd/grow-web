import {
  MousePointerClick,
  Play,
  Hammer,
  Award,
  Briefcase,
} from "lucide-react";

const steps = [
  {
    icon: MousePointerClick,
    number: "1",
    title: "Choose a skill or guided learning path",
    description:
      "Select from our AI-focused courses designed for real-world impact",
  },
  {
    icon: Play,
    number: "2",
    title: "Learn through short, expert-led lessons",
    description: "Engaging, focused content that respects your time",
  },
  {
    icon: Hammer,
    number: "3",
    title: "Build real, hands-on projects",
    description: "Apply what you learn immediately with practical exercises",
  },
  {
    icon: Award,
    number: "4",
    title: "Earn skill verification certificates",
    description: "Showcase your capabilities with recognized credentials",
  },
  {
    icon: Briefcase,
    number: "5",
    title: "Apply your skills to work, business, or income",
    description: "Turn your learning into tangible opportunities",
  },
];

/**
 * `HowItWorks` — explains the learning process on AlcanceNG
 * Pure presentational component
 *
 * @returns {JSX.Element} The how it works section
 */
export default function HowItWorks() {
  return (
    <section className="bg-white py-16">
      <div className="mx-auto max-w-335 px-6">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold text-gray-900 lg:text-4xl">
            Learning on AlcanceNG Is Simple
          </h2>
        </div>

        <div className="relative">
          {/* Connection Line (hidden on mobile) */}
          <div
            className="absolute left-8 top-0 hidden h-full w-0.5 md:block"
            style={{ backgroundColor: "#FFE0B2" }}
            aria-hidden="true"
          />

          <div className="space-y-8">
            {steps.map((step, index) => (
              <div key={step.number} className="relative flex gap-6">
                {/* Step Number Circle */}
                <div
                  className="relative z-10 flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full text-xl font-bold text-white"
                  style={{ backgroundColor: "#D84315" }}
                >
                  {step.number}
                </div>

                {/* Step Content */}
                <div className="flex-1 pb-8">
                  <div className="flex items-start gap-4 rounded-lg bg-gray-50 p-6">
                    <div
                      className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg"
                      style={{ backgroundColor: "#FFE0B2", color: "#D84315" }}
                    >
                      <step.icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div>
                      <h3 className="mb-2 text-lg font-bold text-gray-900">
                        {step.title}
                      </h3>
                      <p className="text-base" style={{ color: "#4A4A4A" }}>
                        {step.description}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
