import Link from "next/link";
import Header from "@/app/components/Header";
import Footer from "@/app/components/Footer";

export default function NotFound() {
  const supportEmail =
    process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "help@alcancetech.com";

  return (
    <div className="min-h-screen flex flex-col bg-linear-to-b from-white via-slate-50 to-white text-slate-900">
      <Header />

      <main className="grow w-full max-w-6xl mx-auto px-6 py-16 sm:py-24 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <section className="space-y-6">
            <h1 className="sr-only">404 — Page not found</h1>
            <div className="w-36 sm:w-48">
              <svg
                viewBox="0 0 160 160"
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-labelledby="leftSvgTitle"
                className="w-full h-auto"
              >
                <title id="leftSvgTitle">Decorative 404 illustration</title>
                <defs>
                  <linearGradient id="g1" x1="0" x2="1">
                    <stop offset="0%" stopColor="#fff1ef" />
                    <stop offset="100%" stopColor="#ffffff" />
                  </linearGradient>
                </defs>

                <rect
                  x="0"
                  y="0"
                  width="160"
                  height="160"
                  rx="14"
                  fill="url(#g1)"
                />

                <g transform="translate(18,20)">
                  <rect
                    x="0"
                    y="0"
                    width="84"
                    height="64"
                    rx="6"
                    fill="#fff"
                    stroke="#F3F4F6"
                  />
                  <path
                    d="M8 14h60"
                    stroke="#F3F4F6"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <circle cx="66" cy="50" r="14" fill="#FFECE8" />
                  <circle cx="66" cy="50" r="6" fill="#D84315" />
                </g>

                <g transform="translate(110,16)">
                  <text
                    x="0"
                    y="44"
                    fontSize="36"
                    fontWeight="700"
                    fill="#D84315"
                  >
                    404
                  </text>
                </g>
              </svg>
            </div>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-700">
              We couldn’t find that page
            </h2>
            <p className="text-slate-600 max-w-xl">
              The page you tried to reach doesn't exist or has been moved. Try
              one of the options below — or search for what you're looking for.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mt-4">
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-md bg-[#D84315] hover:bg-[#BF360C] text-white px-4 py-2 text-sm font-medium shadow"
              >
                Take me home
              </Link>

              <Link
                href="/courses"
                className="inline-flex items-center justify-center rounded-md border border-[#D84315] bg-white text-[#D84315] px-4 py-2 text-sm font-medium hover:bg-[#FFF6F4]"
              >
                Browse courses
              </Link>

              <a
                href={`mailto:${supportEmail}`}
                className="inline-flex items-center justify-center rounded-md text-[#D84315] hover:underline px-4 py-2 text-sm font-medium"
              >
                Contact support
              </a>
            </div>

            <form
              action="/courses"
              method="get"
              className="mt-6 w-full max-w-md"
            >
              <label htmlFor="q" className="sr-only">
                Search courses
              </label>
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-md px-3 py-2 shadow-sm">
                <input
                  id="q"
                  name="q"
                  type="search"
                  placeholder="Search courses"
                  className="w-full outline-none text-sm text-slate-700 placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  className="text-sm text-white bg-[#D84315] hover:bg-[#BF360C] rounded-md px-3 py-1"
                >
                  Search
                </button>
              </div>
            </form>
          </section>

          <aside className="flex items-center justify-center">
            <div className="w-full max-w-md">
              <svg
                viewBox="0 0 400 320"
                className="w-full h-auto"
                xmlns="http://www.w3.org/2000/svg"
                role="img"
                aria-labelledby="nfTitle"
              >
                <title id="nfTitle">Friendly 404 illustration</title>
                <defs>
                  <linearGradient id="bg" x1="0" x2="1">
                    <stop offset="0%" stopColor="#fff7f5" />
                    <stop offset="100%" stopColor="#ffffff" />
                  </linearGradient>
                </defs>
                <rect width="100%" height="100%" rx="12" fill="url(#bg)" />

                {/* Brand-accent circular motif */}
                <circle cx="80" cy="80" r="60" fill="#FFECE8" />
                <circle cx="80" cy="80" r="28" fill="#D84315" opacity="0.12" />

                {/* Stylized magnifying glass / lost marker */}
                <g transform="translate(170,80)">
                  <circle
                    cx="0"
                    cy="0"
                    r="48"
                    fill="#fff"
                    stroke="#FBE9E6"
                    strokeWidth="6"
                  />
                  <path
                    d="M28 28 L56 56"
                    stroke="#D84315"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                  <text
                    x="-12"
                    y="8"
                    fill="#D84315"
                    fontSize="28"
                    fontWeight="700"
                  >
                    404
                  </text>
                </g>

                {/* Helpful card */}
                <g transform="translate(24,180)">
                  <rect
                    x="0"
                    y="0"
                    width="352"
                    height="96"
                    rx="8"
                    fill="#fff"
                    stroke="#F3F4F6"
                  />
                  <text
                    x="16"
                    y="28"
                    fill="#0f172a"
                    fontSize="14"
                    fontWeight="600"
                  >
                    This page can’t be found
                  </text>
                  <text x="16" y="52" fill="#475569" fontSize="12">
                    Try going back home or explore our courses.
                  </text>
                </g>
              </svg>

              <p className="mt-6 text-sm text-slate-500">
                If you think this is an error, email{" "}
                <a
                  href={`mailto:${supportEmail}`}
                  className="text-[#D84315] hover:underline"
                >
                  {supportEmail}
                </a>{" "}
                and we'll investigate.
              </p>
            </div>
          </aside>
        </div>
      </main>

      <Footer />
    </div>
  );
}
