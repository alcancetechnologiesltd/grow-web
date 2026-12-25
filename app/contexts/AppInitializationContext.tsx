"use client";

/**
 * App Initialization Context
 *
 * App-wide client checks that run after the page has rendered. It no longer
 * blocks rendering: pages render straight away (including their server
 * HTML), and the redirects below run once the stored session has been read
 * (auth.authReady). Server-side gates (proxy.ts, the area layouts) handle
 * signed-out access before anything renders.
 *
 * `isInitializing` stays in the context for compatibility and is always
 * false.
 */

import { createContext, useContext, useEffect, ReactNode } from "react";
import { useAuth } from "./AuthContext";
import { usePathname, useRouter } from "next/navigation";
import { getPostAuthRedirect } from "../../lib/enrollment-intent";
import { sessionExpiredInUrl } from "../../lib/auth-cookie";

interface AppInitializationContextType {
  isInitializing: boolean;
  initializationError: string | null;
  // Extensible state for future requirements
  configLoaded: boolean;
  permissionsLoaded: boolean;
  onboardingStatusLoaded: boolean;
}

const AppInitializationContext = createContext<
  AppInitializationContextType | undefined
>(undefined);

export function AppInitializationProvider({
  children,
}: {
  children: ReactNode;
}) {
  const auth = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  // Redirects that depend on the client session, once it has been read.
  useEffect(() => {
    if (!auth.authReady || !pathname) return;
    // On lms.alcance.ng the browser path has no /lms prefix, so "/" is the
    // LMS home, not the hub's. Sending a signed-in learner from there to
    // /dashboard landed on lms.alcance.ng/dashboard, which doesn't exist.
    if (window.location.hostname.startsWith("lms.")) return;

    const isPublicRoute = pathname === "/" || pathname.startsWith("/auth");
    const isMemberRoute = pathname.startsWith("/member-area");

    if (auth.token && isPublicRoute) {
      // The server just signed this person out: stay on sign-in. The
      // sign-in page does its own (checked) redirect after signing in.
      if (sessionExpiredInUrl() || pathname === "/auth/login") return;
      // Signed in on the home or auth pages: go where they were headed
      // (?redirect=...), else to their own area by role (/dashboard decides
      // on the server). Check with the server first: a token the browser
      // kept may have expired or been revoked, and sending that to the
      // dashboard bounces straight back here.
      let cancelled = false;
      fetch("/api/users/me", {
        headers: { Authorization: `Bearer ${auth.token}` },
        cache: "no-store",
      })
        .then((res) => {
          // 401: Providers' fetch watcher clears the session; stay here.
          if (!cancelled && res.status !== 401) router.replace(getPostAuthRedirect());
        })
        .catch(() => {
          // Offline or the API is down: carry on as before.
          if (!cancelled) router.replace(getPostAuthRedirect());
        });
      return () => {
        cancelled = true;
      };
    } else if (!auth.token && isMemberRoute) {
      router.replace(`/auth/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [auth.authReady, auth.token, pathname, router]);

  return (
    <AppInitializationContext.Provider
      value={{
        isInitializing: false,
        initializationError: null,
        configLoaded: true,
        permissionsLoaded: true,
        onboardingStatusLoaded: true,
      }}
    >
      {children}
    </AppInitializationContext.Provider>
  );
}

export function useAppInitialization() {
  const context = useContext(AppInitializationContext);
  if (context === undefined) {
    throw new Error(
      "useAppInitialization must be used within an AppInitializationProvider"
    );
  }
  return context;
}
