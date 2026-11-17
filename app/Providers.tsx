"use client";

import { ReactNode, useEffect } from "react";
import { AuthProvider } from "./contexts/AuthContext";
import { AppInitializationProvider } from "./contexts/AppInitializationContext";
import AppGate from "./components/AppGate";
import { readAuthCookie } from "../lib/auth-cookie";
import { HUB_URL } from "../lib/lms";

/** Pages that need a session; a rejected token there sends the user to sign in. */
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/member-area",
  "/tutor-area",
  "/admin-area",
  "/su-area",
  "/courses/checkout",
  "/lms",
];

function onLmsHost(): boolean {
  return window.location.hostname.startsWith("lms.");
}

function onProtectedPage(): boolean {
  if (onLmsHost()) return true; // every LMS page needs a login
  const path = window.location.pathname;
  return PROTECTED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
}

/** The same-origin path a fetch goes to, or null for other origins. */
function sameOriginPath(input: RequestInfo | URL): string | null {
  try {
    const raw =
      typeof input === "string"
        ? input
        : input instanceof URL
          ? input.href
          : input.url;
    const url = new URL(raw, window.location.href);
    return url.origin === window.location.origin ? url.pathname : null;
  } catch {
    return null;
  }
}

/** Whether the request carried a login: a Bearer header or the auth cookie. */
function sentToken(input: RequestInfo | URL, init?: RequestInit): boolean {
  const auth =
    new Headers(init?.headers).get("authorization") ??
    (input instanceof Request ? input.headers.get("authorization") : null);
  if (auth && /^Bearer\s+\S+/i.test(auth)) return true;
  return !!readAuthCookie();
}

/** Where to sign in again, coming back to the current page afterwards. */
function loginUrl(): string {
  const here = window.location.pathname + window.location.search;
  if (onLmsHost()) {
    return `${HUB_URL}/auth/login?redirect=${encodeURIComponent(window.location.href)}`;
  }
  return `/auth/login?redirect=${encodeURIComponent(here)}`;
}

export default function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const originalFetch = window.fetch.bind(window);

    // Only one redirect, however many requests fail at once
    let isRedirecting = false;

    const patchedFetch = async (
      ...args: Parameters<typeof window.fetch>
    ): ReturnType<typeof window.fetch> => {
      const [input, init] = args;
      // Decide before sending: the cookie may be cleared while it is in flight.
      const path = sameOriginPath(input);
      const watch =
        path !== null &&
        path.startsWith("/api/") &&
        // A wrong password (or expired reset code) is a 401 too; it is not
        // a lost session.
        !path.startsWith("/api/auth/") &&
        sentToken(input, init);

      const res = await originalFetch(...args);
      if (watch && res.status === 401 && !isRedirecting) {
        const redirectTo = onProtectedPage() ? loginUrl() : undefined;
        if (redirectTo) isRedirecting = true;
        // AuthContext clears the session and, on protected pages, redirects.
        window.dispatchEvent(
          new CustomEvent("auth:unauthorized", { detail: { redirectTo } }),
        );
      }
      return res;
    };

    window.fetch = patchedFetch as typeof window.fetch;

    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  return (
    <AuthProvider>
      <AppInitializationProvider>
        <AppGate>{children}</AppGate>
      </AppInitializationProvider>
    </AuthProvider>
  );
}
