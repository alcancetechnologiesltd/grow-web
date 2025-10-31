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
  { name: "Development", icon: Code, bgColor: "#FFF3E0", textColor: "#F57C00" },
  {
    name: "Business",
    icon: Briefcase,
    bgColor: "#FFF8E1",
    textColor: "#FFB700",
  },
  { name: "Design", icon: Palette, bgColor: "#FBE9E7", textColor: "#D84315" },
  {
    name: "Photography",
    icon: Camera,
    bgColor: "#FFF3E0",
    textColor: "#F57C00",
  },
  {
    name: "Marketing",
    icon: TrendingUp,
    bgColor: "#FFF8E1",
    textColor: "#FFB700",
  },
  { name: "Music", icon: Music, bgColor: "#FBE9E7", textColor: "#D84315" },
  {
    name: "Health & Fitness",
    icon: Heart,
    bgColor: "#FFF3E0",
    textColor: "#F57C00",
  },
  {
    name: "IT & Software",
    icon: Wrench,
    bgColor: "#FFF8E1",
    textColor: "#FFB700",
  },
];

export default function Categories() {
  return (
    <section className="bg-gray-50 py-16">
      <div className="mx-auto max-w-[1340px] px-6">
        <h2 className="mb-10 text-3xl font-bold text-gray-900">
          Top categories
        </h2>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
          {categories.map((category) => (
            <div
              key={category.name}
              className="group cursor-pointer rounded-lg bg-white p-6 shadow-sm transition-all hover:scale-105 hover:shadow-md"
            >
              <div
                className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-lg"
                style={{
                  backgroundColor: category.bgColor,
                  color: category.textColor,
                }}
              >
                <category.icon className="h-8 w-8" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 group-hover:text-[#F57C00]">
                {category.name}
              </h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
