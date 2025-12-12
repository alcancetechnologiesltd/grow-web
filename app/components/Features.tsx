import { Users, Award, Infinity, Globe } from "lucide-react";

const features = [
  {
    icon: Users,
    title: "73M+ Students",
    description:
      "Join millions of learners from around the world already learning with Alcance.",
  },
  {
    icon: Award,
    title: "Expert Instructors",
    description:
      "Learn from industry experts who are passionate about teaching.",
  },
  {
    icon: Infinity,
    title: "Lifetime Access",
    description:
      "Learn on your schedule with lifetime access on mobile and desktop.",
  },
  {
    icon: Globe,
    title: "180+ Countries",
    description: "Students from over 180 countries are growing with Alcance.",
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
      <div className="mx-auto max-w-[1340px] px-6">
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
