import { Heart } from "lucide-react";

export default function Hero() {
  return (
    <section className="relative bg-gray-50 overflow-hidden">
      <div className="mx-auto max-w-[1340px] px-6 py-16 lg:py-20">
        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-2">
          {/* Left Content */}
          <div className="space-y-6">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              Learn without limits
            </h1>
            <p className="text-lg text-gray-600 lg:text-xl">
              Start, switch, or advance your career with more than 220,000
              courses, Professional Certificates, and degrees from world-class
              universities and companies.
            </p>
            <div className="flex flex-col gap-4 sm:flex-row">
              <button
                className="rounded px-8 py-4 text-base font-medium text-white hover:opacity-90 transition-all"
                style={{ backgroundColor: "#F57C00" }}
              >
                Join for Free
              </button>
              <button
                className="flex items-center justify-center gap-2 rounded border-2 px-8 py-4 text-base font-medium hover:bg-gray-100 transition-colors"
                style={{ borderColor: "#F57C00", color: "#F57C00" }}
              >
                <Heart className="h-5 w-5" />
                Support Us
              </button>
            </div>
          </div>

          {/* Right Image */}
          <div className="relative hidden lg:block">
            <div className="relative h-[400px] w-full rounded-lg overflow-hidden shadow-2xl">
              <div
                className="absolute inset-0 flex items-center justify-center"
                style={{
                  background:
                    "linear-gradient(to bottom right, #FFB700, #F57C00, #D84315)",
                }}
              >
                <div className="text-center text-white">
                  <svg
                    className="mx-auto h-32 w-32"
                    fill="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" />
                  </svg>
                  <p className="mt-4 text-2xl font-semibold">
                    Start Learning Today
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
