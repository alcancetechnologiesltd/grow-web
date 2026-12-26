import { HeroActions, HeroMedia } from "./HeroClient";

/**
 * `Hero` — primary landing section with main marketing message and CTAs.
 * Keep content presentational and free of heavy logic.
 *
 * @returns {JSX.Element} The hero section.
 */
export default function Hero() {
  return (
    <section className="relative bg-gray-50 overflow-hidden">
      <div className="mx-auto max-w-335 px-6 py-8 sm:py-16 lg:py-20">
        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-2">
          {/* Left Content (server-rendered for better LCP) */}
          <div className="space-y-4 sm:space-y-6">
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              Learn Practical AI Skills to Thrive in the Future of Work
            </h1>
            <p
              className="text-base sm:text-lg lg:text-xl"
              style={{ color: "#4A4A4A" }}
            >
              Grow with AlcanceNG helps young minds across Africa and beyond
              build <strong>real, AI-powered skills</strong> for careers,
              businesses, and the digital economy — through short, hands-on,
              expert-led learning.
            </p>
            {/* The bullet list is left out on phones to keep the hero short. */}
            <ul
              className="hidden space-y-2 text-base sm:block lg:text-lg"
              style={{ color: "#4A4A4A" }}
            >
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>AI automation, research & content creation</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Short, focused courses with real outcomes</span>
              </li>
              <li className="flex items-start">
                <span className="mr-2">•</span>
                <span>Skills you can apply, monetize, and grow with</span>
              </li>
            </ul>

            {/* Client actions: keep interactive bits in a client component */}
            <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
              <HeroActions />
            </div>
          </div>

          {/* Right Media (client-rendered) */}
          <HeroMedia />
        </div>
      </div>
    </section>
  );
}
