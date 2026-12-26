import Link from "next/link";
import { getCategoryStyle } from "../../lib/categoryStyles";

export type CategoryItem = {
  id: string;
  name: string;
  slug?: string;
  description?: string | null;
};

type Props = {
  categories?: CategoryItem[];
  /** Courses per category id, over the whole catalogue; null if unknown. */
  counts?: Record<string, number> | null;
};

/**
 * `Categories` — course categories as navigation tiles, with how many
 * courses each has. Empty categories are left out; when the counts are
 * unknown (courses failed to load) every category is shown without a count.
 */
export default function Categories({ categories, counts }: Props) {
  const source = (categories ?? []).filter(
    (c) => !counts || (counts[c.id] ?? 0) > 0,
  );
  if (source.length === 0) return null;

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
            {source.map((category) => {
              const style = getCategoryStyle(category.slug ?? category.name);
              const Icon = style.icon;
              const key = category.id ?? category.slug ?? category.name;
              return (
                <li key={key}>
                  <Link
                    href={`/courses?category=${encodeURIComponent(
                      category.id,
                    )}`}
                    className="group relative block rounded-lg bg-white p-6 shadow-sm transition-all hover:scale-105 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2"
                    aria-label={
                      counts
                        ? `Browse ${category.name} courses (${counts[category.id]})`
                        : `Browse ${category.name} courses`
                    }
                  >
                    {counts && (
                      <span className="absolute right-3 top-3 inline-flex items-center justify-center rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold text-gray-700 border">
                        {counts[category.id]}
                      </span>
                    )}
                    <div
                      className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: style.bgColor,
                        color: style.textColor,
                      }}
                      aria-hidden="true"
                    >
                      {Icon ? <Icon className="h-8 w-8" /> : null}
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-[#D84315]">
                      {category.name}
                    </h3>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </section>
  );
}
