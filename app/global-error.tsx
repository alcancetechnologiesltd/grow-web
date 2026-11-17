"use client";

import { useEffect, useState } from "react";

const RELOAD_KEY = "grow:chunk-reload-at";

/** A chunk from an older build that is no longer on the server. */
function isChunkLoadError(error: Error): boolean {
  return (
    error?.name === "ChunkLoadError" ||
    /Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed/i.test(
      error?.message ?? "",
    )
  );
}

/** Reloads once a minute at most, so a real failure can't loop. */
function reloadOnce(): boolean {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) || 0);
    if (Date.now() - last < 60_000) return false;
    sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
  } catch {
    return false;
  }
  window.location.reload();
  return true;
}

/**
 * Last-resort error page, used when the root layout itself fails. It
 * replaces the whole document, so it brings its own <html>, <body> and
 * styles (globals.css is not loaded here).
 */
export default function GlobalError({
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

  const brand = "#D84315";
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f9fafb",
          color: "#111827",
          fontFamily:
            "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
          padding: 16,
          boxSizing: "border-box",
        }}
      >
        {reloading ? (
          <p>Updating to the latest version…</p>
        ) : (
          <main
            style={{
              width: "100%",
              maxWidth: 420,
              background: "#fff",
              borderRadius: 8,
              padding: 32,
              textAlign: "center",
              boxShadow: "0 1px 3px rgba(0,0,0,.1)",
            }}
          >
            <p style={{ margin: 0, fontWeight: 700, fontSize: 20, color: brand }}>
              Grow{" "}
              <span style={{ fontWeight: 400, fontSize: 14, color: "#4b5563" }}>
                with AlcanceNG
              </span>
            </p>
            <h1 style={{ margin: "24px 0 8px", fontSize: 24 }}>
              Something went wrong
            </h1>
            <p style={{ margin: 0, color: "#4b5563" }}>
              The page couldn&apos;t load. Try again, or head back to the home
              page.
            </p>
            <div
              style={{
                marginTop: 24,
                display: "flex",
                gap: 12,
                justifyContent: "center",
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                onClick={() => reset()}
                style={{
                  background: brand,
                  color: "#fff",
                  border: 0,
                  borderRadius: 4,
                  padding: "10px 20px",
                  fontSize: 16,
                  fontWeight: 500,
                  cursor: "pointer",
                }}
              >
                Try again
              </button>
              {/* A full page load, not client navigation: the app may be broken. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a
                href="/"
                style={{
                  border: "2px solid #111827",
                  borderRadius: 4,
                  padding: "8px 20px",
                  color: "#111827",
                  textDecoration: "none",
                  fontWeight: 500,
                }}
              >
                Go home
              </a>
            </div>
            {error?.digest && (
              <p style={{ marginTop: 24, fontSize: 12, color: "#9ca3af" }}>
                Error ID: {error.digest}
              </p>
            )}
          </main>
        )}
      </body>
    </html>
  );
}
