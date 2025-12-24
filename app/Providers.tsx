"use client";

import { ReactNode, useEffect } from "react";
import { AuthProvider } from "./contexts/AuthContext";
import { AppInitializationProvider } from "./contexts/AppInitializationContext";
import AppGate from "./components/AppGate";

export default function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const originalFetch = window.fetch.bind(window);

    const patchedFetch = async (
      ...args: Parameters<typeof window.fetch>
    ): ReturnType<typeof window.fetch> => {
      try {
        const res = await originalFetch(...args);
        if (res && res.status === 401) {
          // Do not force navigation from the global fetch wrapper. Emit an
          // event so the app can decide whether to show a modal or navigate.
          let requestUrl = "";
          try {
            const req = args[0] as any;
            requestUrl = typeof req === "string" ? req : req?.url || "";
          } catch (e) {
            requestUrl = "";
          }

          window.dispatchEvent(
            new CustomEvent("auth:unauthorized", {
              detail: { url: requestUrl },
            })
          );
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
