"use client";

import { useEffect } from "react";

/** The page the visitor wanted (saved by the offline page), else home. */
function wantedUrl(): string {
  try {
    const from = sessionStorage.getItem("grow_offline_from");
    // Saved again if this attempt fails too.
    sessionStorage.removeItem("grow_offline_from");
    if (from && new URL(from).origin === location.origin) return from;
  } catch {
    /* ignore */
  }
  return location.pathname === "/offline" ? "/" : location.href;
}

/** Tries the page again, and does so by itself when the connection is back. */
export default function RetryButton() {
  useEffect(() => {
    const retry = () => location.assign(wantedUrl());
    window.addEventListener("online", retry);
    return () => window.removeEventListener("online", retry);
  }, []);

  return (
    <button
      type="button"
      onClick={() => location.assign(wantedUrl())}
      className="mt-6 rounded bg-[#D84315] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#BF360C]"
    >
      Try again
    </button>
  );
}
