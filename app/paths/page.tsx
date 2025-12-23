import Link from "next/link";

export const metadata = {
  title: "AI Skill Paths — Grow with AlcanceNG",
  description:
    "Choose a guided learning path: Student, Creator, Business, or Builder — each designed to get you job-ready with practical AI skills.",
  openGraph: {
    title: "AI Skill Paths — Grow with AlcanceNG",
    description:
      "Guided learning paths to build practical AI skills that translate to opportunities.",
    images: [{ url: "/og-home.svg", width: 1200, height: 630 }],
  },
};

export default function PathsPage() {
  return (
    <main className="mx-auto max-w-335 px-6 py-16">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">AI Skill Paths</h1>
      <p className="mb-8 text-lg" style={{ color: "#4A4A4A" }}>
        Choose a path that matches your goals and grow step-by-step with
        practical, project-based learning.
      </p>

      <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <li className="rounded-lg bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-xl font-bold">Student AI Path</h2>
          <p className="text-sm mb-4">
            AI Research Assistant → Prompt Engineering → AI Career Accelerator
          </p>
          <Link
            href="/paths/student"
            className="text-sm font-bold text-[#D84315]"
          >
            Explore Student Path →
          </Link>
        </li>

        <li className="rounded-lg bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-xl font-bold">Creator AI Path</h2>
          <p className="text-sm mb-4">
            AI Content Creation → AI Automation → Monetization Strategies
          </p>
          <Link
            href="/paths/creator"
            className="text-sm font-bold text-[#D84315]"
          >
            Explore Creator Path →
          </Link>
        </li>

        <li className="rounded-lg bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-xl font-bold">Business AI Path</h2>
          <p className="text-sm mb-4">
            AI Chatbots → AI Automation → AI for Business & Freelancing
          </p>
          <Link
            href="/paths/business"
            className="text-sm font-bold text-[#D84315]"
          >
            Explore Business Path →
          </Link>
        </li>

        <li className="rounded-lg bg-white p-6 shadow-sm">
          <h2 className="mb-2 text-xl font-bold">Builder AI Path</h2>
          <p className="text-sm mb-4">
            No-Code AI Apps → AI Automation → Advanced AI Tools
          </p>
          <Link
            href="/paths/builder"
            className="text-sm font-bold text-[#D84315]"
          >
            Explore Builder Path →
          </Link>
        </li>
      </ul>
    </main>
  );
}
