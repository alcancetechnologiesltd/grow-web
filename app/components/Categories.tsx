import {
  Code,
  Briefcase,
  Palette,
  Camera,
  TrendingUp,
  Music,
  Heart,
  Wrench,
} from "lucide-react";

const categories = [
  { name: "Development", icon: Code, bgColor: "#FFE0B2", textColor: "#BF360C" },
  {
    name: "Business",
    icon: Briefcase,
    bgColor: "#FFECB3",
    textColor: "#E65100",
  },
  { name: "Design", icon: Palette, bgColor: "#FFCCBC", textColor: "#BF360C" },
  {
    name: "Photography",
    icon: Camera,
    bgColor: "#FFE0B2",
    textColor: "#D84315",
  },
  {
    name: "Marketing",
    icon: TrendingUp,
    bgColor: "#FFECB3",
    textColor: "#E65100",
  },
  { name: "Music", icon: Music, bgColor: "#FFCCBC", textColor: "#BF360C" },
  {
    name: "Health & Fitness",
    icon: Heart,
    bgColor: "#FFE0B2",
    textColor: "#D84315",
  },
  {
    name: "IT & Software",
    icon: Wrench,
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
      <div className="mx-auto max-w-[1340px] px-6">
        <h2
          id="categories-heading"
          className="mb-10 text-3xl font-bold text-gray-900"
        >
          Top categories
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
