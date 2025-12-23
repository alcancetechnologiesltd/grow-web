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

export default function Home() {
  /**
   * `Home` — default page exporting the home content.
   * AuthProvider is now handled globally in the Providers component.
   *
   * @returns {JSX.Element} The home page component.
   */
  return <HomeContent />;
}
