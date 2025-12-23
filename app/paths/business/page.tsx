import Link from "next/link";

export const metadata = {
  title: "Business AI Path — Grow with AlcanceNG",
  description: "Placeholder: Business AI Path — content coming soon.",
};

export default function BusinessPathPlaceholder() {
  return (
    <main className="min-h-screen bg-white py-16">
      <div className="mx-auto max-w-3xl px-6">
        <div className="flex justify-end mb-4">
          <Link
            href="/"
            className="inline-flex items-center rounded px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Home
          </Link>
        </div>

        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">Business AI Path</h1>
          <p className="mt-4 text-gray-600">
            Placeholder content — detailed curriculum and courses will be
            available soon. In the meantime, explore related courses.
          </p>

          <div className="mt-8 flex justify-center gap-4">
            <Link
              href="/paths"
              className="inline-block rounded border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
            >
              ← Back to paths
            </Link>
            <Link
              href="/courses"
              className="inline-block rounded bg-[#D84315] px-4 py-2 text-sm font-bold text-white"
            >
              Browse Courses
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
