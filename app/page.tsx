import type { Metadata } from "next";
import HomeContent, { type FeaturedCourse } from "./components/HomeContent";
import {
  getCategories,
  getCourses,
  type CatalogCategory,
  type CatalogCourse,
} from "@/lib/catalog";
import { OG_DEFAULTS } from "@/lib/seo";

/** The home page is static, refreshed from the API at most every 5 minutes. */
export const revalidate = 300;

export const metadata: Metadata = {
  title: {
    absolute:
      "Grow with AlcanceNG: practical AI, programming, security and DevOps courses",
  },
  alternates: { canonical: "/" },
  openGraph: { ...OG_DEFAULTS, url: "/" },
};

/** How many courses the featured row shows. */
const FEATURED_COUNT = 8;

/** Only the fields the featured row needs, to keep the page payload small. */
function toFeatured(c: CatalogCourse): FeaturedCourse {
  return {
    id: c.id,
    slug: c.slug,
    title: c.title,
    tutorName: c.tutorName,
    thumbnailUrl: c.thumbnailUrl ?? null,
    priceUsd: c.priceUsd ?? null,
    discountedPriceUsd: c.discountedPriceUsd ?? null,
    isDiscountActive: c.isDiscountActive ?? false,
    category: c.category ? { id: c.category.id, name: c.category.name } : null,
  };
}

export default async function Home() {
  // The catalogue helpers throw when the API is down. The home page still
  // renders then, just without courses or categories.
  const [coursesResult, categoriesResult] = await Promise.allSettled([
    getCourses(),
    getCategories(),
  ]);
  const courses: CatalogCourse[] =
    coursesResult.status === "fulfilled" ? coursesResult.value : [];
  const categories: CatalogCategory[] =
    categoriesResult.status === "fulfilled" ? categoriesResult.value : [];

  // Courses per category, counted over the whole catalogue.
  // null when the courses could not be loaded.
  let counts: Record<string, number> | null = null;
  if (courses.length > 0) {
    counts = {};
    for (const c of courses) {
      const id = c.categoryId ?? c.category?.id;
      if (id) counts[id] = (counts[id] ?? 0) + 1;
    }
  }

  return (
    <HomeContent
      categories={categories}
      counts={counts}
      featured={courses.slice(0, FEATURED_COUNT).map(toFeatured)}
    />
  );
}
