"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import BrandLogo from "./components/BrandLogo";

const RELOAD_KEY = "grow:chunk-reload-at";

/**
 * A chunk from an older build that is no longer on the server (an open tab
 * or a cached page after a deploy).
 */
function isChunkLoadError(error: Error): boolean {
  return (
    error?.name === "ChunkLoadError" ||
    /Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed/i.test(
      error?.message ?? "",
    )
  );
}

/**
 * Reloads the page once to pick up the new build. Returns false when it
 * already did so in the last minute (so a real failure can't loop).
 */
function reloadOnce(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < 60_000) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    return false; // no storage: can't guard against a loop, so don't reload
  }
  window.location.reload();
  return true;
}

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const [reloading, setReloading] = useState(false);

  useEffect(() => {
    if (isChunkLoadError(error) && reloadOnce()) {
      setReloading(true);
      return;
    }
    console.error(error);
  }, [error]);

  if (reloading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <p className="text-gray-700">Updating to the latest version…</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      <div className="w-full max-w-md rounded-lg bg-white p-8 text-center shadow">
        <div className="flex justify-center">
          <BrandLogo size="sm" />
        </div>
        <h1 className="mt-6 text-2xl font-bold text-gray-900">
          Something went wrong
        </h1>
        <p className="mt-2 text-gray-600">
          This page hit a problem. Try again, or head back to the home page.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="rounded bg-[#D84315] px-5 py-2.5 font-medium text-white hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded border-2 border-gray-900 px-5 py-2 font-medium text-gray-900 hover:bg-gray-100"
          >
            Go home
          </Link>
        </div>
        {error?.digest && (
          <p className="mt-6 text-xs text-gray-400">Error ID: {error.digest}</p>
        )}
      </div>
    </main>
  );
}
