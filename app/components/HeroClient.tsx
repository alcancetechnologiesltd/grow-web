"use client";

import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

export function HeroActions() {
  const { openSignup } = useAuth();
  return (
    <>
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
        data-ga-label="Explor AI powered skills"
        className="flex items-center justify-center gap-2 rounded border-2 px-8 py-4 text-base font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2"
        style={{ borderColor: "#D84315", color: "#D84315" }}
        aria-label="Explor AI powered skills"
      >
        Explor AI powered skills
      </a>
    </>
  );
}

export function HeroMedia() {
  return (
    <div
      className="relative hidden lg:block"
      role="img"
      aria-label="Educational content illustration"
    >
      <div className="relative h-100 w-full rounded-lg overflow-hidden shadow-2xl bg-gray-100">
        <HeroVideo />
      </div>
    </div>
  );
}

// Public Cloudinary asset; viewing it needs no credentials.
const HERO_VIDEO_URL =
  "https://res.cloudinary.com/dwjb5m7tj/video/upload/v1765555934/Start-your-growth-journey_yn8r8r.mp4";

function HeroVideo() {
  const [failed, setFailed] = useState(false);

  if (!failed) {
    return (
      <video
        src={HERO_VIDEO_URL}
        autoPlay
        muted
        loop
        playsInline
        className="h-full w-full object-cover"
        aria-label="Intro video"
        onError={() => setFailed(true)}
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
