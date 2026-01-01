"use client";

import { ReactNode, useEffect } from "react";
import { AuthProvider } from "./contexts/AuthContext";
import { AppInitializationProvider } from "./contexts/AppInitializationContext";
import AppGate from "./components/AppGate";

export default function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const originalFetch = window.fetch.bind(window);

    // Track if a 401 redirect is already in progress to prevent multiple redirects
    let isRedirecting = false;

    const patchedFetch = async (
      ...args: Parameters<typeof window.fetch>
    ): ReturnType<typeof window.fetch> => {
      try {
        const res = await originalFetch(...args);
        if (res && res.status === 401 && !isRedirecting) {
          // Get the current page for the redirect query parameter
          const currentPath = window.location.pathname + window.location.search;

          // Only add redirect for member-area pages
          const shouldAddRedirect =
            currentPath.startsWith("/member-area") ||
            currentPath.startsWith("/su-area") ||
            currentPath.startsWith("/admin-area") ||
            currentPath.startsWith("/tutor-area");

          // Emit event to trigger logout and redirect
          window.dispatchEvent(
            new CustomEvent("auth:unauthorized", {
              detail: {
                shouldRedirect: true,
                redirectPath: shouldAddRedirect ? currentPath : undefined,
              },
            })
          );

          isRedirecting = true;
        }
        return res;
      } catch (err) {
        throw err;
      }
    };

    // Patch global fetch
    // @ts-ignore
    window.fetch = patchedFetch;

    return () => {
      // restore original
      // @ts-ignore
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
