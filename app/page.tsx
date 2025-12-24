import HomeContent from "./components/HomeContentClient";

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
  // fetch categories from backend; base URL can be set with env var
  const base =
    process.env.NEXT_PUBLIC_API_BASE_URL || process.env.API_BASE_URL || "";
  const path = "/api/v1/categories?skip=0&take=10";
  const url = base ? `${base.replace(/\/$/, "")}${path}` : path;

  let categories: any[] = [];
  try {
    const headers: Record<string, string> = {};
    if (process.env.API_KEY) headers["X-API-Key"] = process.env.API_KEY;
    const res = await fetch(url, { cache: "no-store", headers });
    if (res.ok) {
      const data = await res.json();
      categories = data?.items ?? [];
    }
  } catch (e) {
    // swallow and use fallback empty array
    // console.error("Failed to fetch categories", e);
  }

  // Fetch a small set of featured courses for the landing page.
  const coursesPath = "/api/v1/courses?skip=0&take=8";
  const coursesUrl = base
    ? `${base.replace(/\/$/, "")}${coursesPath}`
    : coursesPath;

  let courses: any[] = [];
  try {
    const headers: Record<string, string> = {};
    if (process.env.API_KEY) headers["X-API-Key"] = process.env.API_KEY;
    const res = await fetch(coursesUrl, { cache: "no-store", headers });
    if (res.ok) {
      const data = await res.json();
      courses = data?.items ?? [];
    }
  } catch (e) {
    // keep empty list on error
  }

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
