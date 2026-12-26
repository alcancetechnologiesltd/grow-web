"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useAuth } from "../contexts/AuthContext";
import { LMS_URL } from "../../lib/lms";

const noopSubscribe = () => () => {};

/** True once on the client, so signed-in UI never mismatches the server HTML. */
function useHydrated() {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function HeroActions() {
  const auth = useAuth();
  const hydrated = useHydrated();
  const signedIn = hydrated && auth.signedIn;
  return (
    <>
      <a
        href={signedIn ? LMS_URL : "/courses"}
        data-ga-event="hero_cta_start_learning"
        data-ga-label={signedIn ? "Go to my courses" : "Browse courses"}
        className="flex items-center justify-center rounded px-8 py-3 sm:py-4 text-base font-medium text-white transition-all focus:outline-none focus:ring-2 focus:ring-offset-2"
        style={{ backgroundColor: "#D84315" }}
        onMouseEnter={(e) =>
          (e.currentTarget.style.backgroundColor = "#BF360C")
        }
        onMouseLeave={(e) =>
          (e.currentTarget.style.backgroundColor = "#D84315")
        }
      >
        {signedIn ? "Go to my courses" : "Browse courses"}
      </a>
      <a
        href="/courses"
        data-ga-event="hero_cta_explore_paths"
        data-ga-label="Explore AI-powered skills"
        className="flex items-center justify-center gap-2 rounded border-2 px-8 py-3 sm:py-4 text-base font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2"
        style={{ borderColor: "#D84315", color: "#D84315" }}
      >
        Explore AI-powered skills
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

// Public Cloudinary asset; viewing it needs no credentials. Served resized
// (960px wide, auto format and quality) rather than the full-size upload.
const HERO_VIDEO_BASE = "https://res.cloudinary.com/dwjb5m7tj/video/upload";
const HERO_VIDEO_ID = "v1765555934/Start-your-growth-journey_yn8r8r";
const HERO_VIDEO_URL = `${HERO_VIDEO_BASE}/f_auto,q_auto,w_960/${HERO_VIDEO_ID}.mp4`;
/** First frame of the same video, as an image. */
const HERO_POSTER_URL = `${HERO_VIDEO_BASE}/so_0,f_auto,q_auto,w_960/${HERO_VIDEO_ID}.jpg`;

const WIDE_QUERY = "(min-width: 1024px)";

/** Data saver on (Chrome/Android "Lite mode" and similar). */
function prefersSaveData(): boolean {
  const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
  return nav.connection?.saveData === true;
}

function HeroVideo() {
  const [failed, setFailed] = useState(false);
  // "video" on wide screens, "poster" on wide screens with data saver on,
  // null on small screens (the hero media is hidden there) and before mount.
  const [mode, setMode] = useState<"video" | "poster" | null>(null);

  useEffect(() => {
    const mq = window.matchMedia(WIDE_QUERY);
    const update = () =>
      setMode(mq.matches ? (prefersSaveData() ? "poster" : "video") : null);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (mode === null) return null;

  if (!failed && mode === "video") {
    return (
      <video
        src={HERO_VIDEO_URL}
        poster={HERO_POSTER_URL}
        preload="none"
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

  if (!failed && mode === "poster") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={HERO_POSTER_URL}
        alt=""
        width={960}
        height={540}
        className="h-full w-full object-cover"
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
