import HomeContent from "./components/HomeContentClient";
import { apiKeyHeaders } from "@/lib/backend";

/** The home page is static, refreshed from the API at most this often. */
const REVALIDATE_SECONDS = 300;
export const revalidate = 300;

// Simple page-level SEO metadata and Open Graph (edit canonical to your site URL)
export const metadata = {
  title: "Grow with AlcanceNG — Practical AI Skills for the AI Generation",
  description:
    "Grow with AlcanceNG helps learners across Africa and beyond build real, AI-powered skills for careers and businesses through short, hands-on, expert-led learning.",
  alternates: { canonical: "https://alcance.ng/" },
  openGraph: {
    title: "Grow with AlcanceNG — Practical AI Skills",
    description:
      "Practical, project-based AI courses — automation, content creation, and prompt engineering.",
    url: "https://grow.alcance.ng/",
    images: [{ url: "/og-home.svg", width: 1200, height: 630 }],
    siteName: "Grow with AlcanceNG",
  },
  twitter: { card: "summary_large_image" },
};

export default async function Home() {
  /**
   * `Home` — default page exporting the home content.
   * AuthProvider is now handled globally in the Providers component.
   *
   * @returns {JSX.Element} The home page component.
   */
  const base = (
    process.env.NEXT_PUBLIC_API_BASE_URL || process.env.API_BASE_URL || ""
  ).replace(/\/$/, "");
  const headers = apiKeyHeaders();

  // Nothing here is per visitor, so the page is rendered statically and
  // refreshed every few minutes; both lists are fetched in parallel.
  const getItems = async (path: string): Promise<any[]> => {
    try {
      const res = await fetch(`${base}${path}`, {
        headers,
        next: { revalidate: REVALIDATE_SECONDS },
      });
      if (!res.ok) return [];
      const data = await res.json();
      return data?.items ?? [];
    } catch {
      return [];
    }
  };
  const [categories, fetchedCourses] = await Promise.all([
    getItems("/api/v1/categories?skip=0&take=10"),
    getItems("/api/v1/courses?skip=0&take=8"),
  ]);
  let courses = fetchedCourses;

  // Attach category objects to courses so frontend components can read
  // `course.category.name` like they expect. Match by `categoryId` or
  // `course.category?.id` if available.
  try {
    if (categories && categories.length > 0 && courses && courses.length > 0) {
      const catMap = new Map<string, any>();
      categories.forEach((c) => {
        if (c && (c.id || c.slug || c.name)) catMap.set(String(c.id), c);
      });

      courses = courses.map((course) => {
        const cid =
          course?.categoryId ??
          course?.category?.id ??
          course?.category ??
          null;
        if (!cid) return course;
        const cat = catMap.get(String(cid));
        if (cat) return { ...course, category: course.category ?? cat };
        return course;
      });
    }
  } catch (mapErr) {
    // non-fatal: if mapping fails, keep original courses
    // console.error('Course-category mapping failed', mapErr);
  }

  return <HomeContent categories={categories} courses={courses} />;
}
