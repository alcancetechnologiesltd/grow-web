import {
  Bot,
  Search,
  Video,
  MessageSquare,
  Workflow,
  Briefcase,
  GraduationCap,
  Sparkles,
} from "lucide-react";

const categories = [
  {
    name: "AI Automation",
    icon: Workflow,
    bgColor: "#FFE0B2",
    textColor: "#BF360C",
  },
  {
    name: "AI Research Assistant",
    icon: Search,
    bgColor: "#FFECB3",
    textColor: "#E65100",
  },
  {
    name: "AI Content Creation",
    icon: Video,
    bgColor: "#FFCCBC",
    textColor: "#BF360C",
  },
  {
    name: "Prompt Engineering",
    icon: MessageSquare,
    bgColor: "#FFE0B2",
    textColor: "#D84315",
  },
  {
    name: "AI Chatbots",
    icon: Bot,
    bgColor: "#FFECB3",
    textColor: "#E65100",
  },
  {
    name: "No-Code AI Apps",
    icon: Sparkles,
    bgColor: "#FFCCBC",
    textColor: "#BF360C",
  },
  {
    name: "AI for Business",
    icon: Briefcase,
    bgColor: "#FFE0B2",
    textColor: "#D84315",
  },
  {
    name: "AI Career Skills",
    icon: GraduationCap,
    bgColor: "#FFECB3",
    textColor: "#E65100",
  },
];

export default function Categories() {
  /**
   * `Categories` — lists course categories as navigation tiles.
   * Purely presentational; avoid embedding data-fetching here.
   *
   * @returns {JSX.Element} The categories section.
   */
  return (
    <section className="bg-gray-50 py-16" aria-labelledby="categories-heading">
      <div className="mx-auto max-w-335 px-6">
        <h2
          id="categories-heading"
          className="mb-10 text-3xl font-bold text-gray-900"
        >
          Explore AI Skills
        </h2>

        <nav aria-label="Course categories">
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
            {categories.map((category) => (
              <li key={category.name}>
                <a
                  href="#"
                  className="group block rounded-lg bg-white p-6 shadow-sm transition-all hover:scale-105 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2"
                  aria-label={`Browse ${category.name} courses`}
                >
                  <div
                    className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: category.bgColor,
                      color: category.textColor,
                    }}
                    aria-hidden="true"
                  >
                    <category.icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 group-hover:text-[#D84315]">
                    {category.name}
                  </h3>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
