"use client";

import { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { Heart } from "lucide-react";

/**
 * `Hero` — primary landing section with main marketing message and CTAs.
 * Keep content presentational and free of heavy logic.
 *
 * @returns {JSX.Element} The hero section.
 */
export default function Hero() {
  const { openSignup } = useAuth();
  return (
    <section className="relative bg-gray-50 overflow-hidden">
      <div className="mx-auto max-w-335 px-6 py-16 lg:py-20">
        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-2">
          {/* Left Content */}
          <div className="space-y-6">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              Learn Practical AI Skills to Thrive in the Future of Work
            </h1>
            <p className="text-lg lg:text-xl" style={{ color: "#4A4A4A" }}>
              Grow with AlcanceNG helps young minds across Africa and beyond
              build <strong>real, AI-powered skills</strong> for careers,
              businesses, and the digital economy — through short, hands-on,
              expert-led learning.
            </p>
            <ul
              className="space-y-2 text-base lg:text-lg"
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
            <div className="flex flex-col gap-4 sm:flex-row">
              <button
                type="button"
                onClick={() => openSignup()}
                data-ga-event="hero_cta_start_learning"
                data-ga-label="Start Learning for Free"
                className="rounded px-8 py-4 text-base font-medium text-white transition-all focus:outline-none focus:ring-2 focus:ring-offset-2"
                style={{ backgroundColor: "#D84315" }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor = "#BF360C")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = "#D84315")
                }
                aria-label="Start learning for free"
              >
                Start Learning for Free
              </button>
              <a
                href="/courses"
                data-ga-event="hero_cta_explore_paths"
                data-ga-label="Explore AI Skill Paths"
                className="flex items-center justify-center gap-2 rounded border-2 px-8 py-4 text-base font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2"
                style={{ borderColor: "#D84315", color: "#D84315" }}
                aria-label="Explore AI skill paths"
              >
                Explore AI Skill Paths
              </a>
            </div>
          </div>

          {/* Right Media (video from Cloudinary) */}
          <div
            className="relative hidden lg:block"
            role="img"
            aria-label="Educational content illustration"
          >
            <div className="relative h-100 w-full rounded-lg overflow-hidden shadow-2xl bg-gray-100">
              <HeroVideoPlaceholder />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroVideoPlaceholder() {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    fetch("/api/cloudinary/hero")
      .then((res) => res.json())
      .then((data) => {
        if (!mounted) return;
        if (data?.url) setVideoUrl(data.url);
      })
      .catch(() => {
        // swallow errors; keep placeholder
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center text-white">
          <svg
            className="mx-auto h-32 w-32 text-white/90"
            fill="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
            focusable="false"
          >
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" />
          </svg>
          <p className="mt-4 text-2xl font-semibold drop-shadow-lg text-white/90">
            Loading preview...
          </p>
        </div>
      </div>
    );
  }

  if (videoUrl) {
    return (
      <video
        src={videoUrl}
        autoPlay
        muted
        loop
        playsInline
        className="h-full w-full object-cover"
        aria-label="Intro video"
      />
    );
  }

  return (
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
          aria-hidden="true"
          focusable="false"
        >
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z" />
        </svg>
        <p className="mt-4 text-2xl font-semibold drop-shadow-lg">
          Start Learning Today
        </p>
      </div>
    </div>
  );
}
