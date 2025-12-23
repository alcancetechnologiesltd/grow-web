"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

export default function PathsOverlayClient() {
  const [open, setOpen] = useState(true);
  const [loadingPath, setLoadingPath] = useState<string | null>(null);
  const router = useRouter();
  const [, startTransition] = useTransition();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function close() {
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="About AI Skill Paths"
      className="fixed inset-0 z-50 flex items-center justify-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      <div className="relative z-10 mx-4 max-w-2xl rounded-lg bg-white p-6 shadow-xl">
        <button
          aria-label="Close and return home"
          className="absolute right-3 top-3 inline-flex items-center justify-center rounded-full p-1 text-gray-600 hover:bg-gray-100"
          onClick={async () => {
            setLoadingPath("/");
            startTransition(() => router.push("/"));
            close();
          }}
        >
          <X className="h-4 w-4" />
        </button>

        <h2 className="mb-2 text-2xl font-bold text-gray-900">
          What are AI Skill Paths?
        </h2>
        <p className="mb-4 text-gray-700">
          Our AI Skill Paths are curated, project-driven learning journeys
          designed to take you from fundamentals to practical, job-ready skills.
          Each path focuses on clear outcomes — build real projects, master
          tools and workflows, and develop a portfolio recruiters and clients
          love.
        </p>

        <h3 className="mb-2 text-lg font-semibold text-gray-900">
          Why you should anticipate this
        </h3>
        <ul className="mb-4 list-disc pl-5 text-gray-700">
          <li>Actionable, hands-on projects that demonstrate your skills.</li>
          <li>
            Step-by-step modules that reduce overwhelm and boost momentum.
          </li>
          <li>
            Guidance tailored for Students, Creators, Businesses and Builders.
          </li>
        </ul>

        <div className="flex justify-end">
          <button
            onClick={async () => {
              setLoadingPath("/courses");
              startTransition(() => router.push("/courses"));
            }}
            className="inline-flex items-center gap-2 rounded bg-[#D84315] px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
          >
            {loadingPath === "/courses" ? (
              <span className="inline-flex items-center gap-2">
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Loading...
              </span>
            ) : (
              "Browse Courses"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
