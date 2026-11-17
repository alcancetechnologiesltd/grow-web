"use client";

/**
 * App Initialization Context
 *
 * This context provides a centralized pre-render resolution layer that blocks
 * rendering of all screens until the app is fully ready. It ensures smooth and
 * consistent UX by resolving all required app state before rendering.
 *
 * Key Features:
 * - Blocks rendering until all app state is resolved
 * - Shows global loading indicator during resolution
 * - Handles redirects before screen rendering
 * - Extensible for future requirements (config, permissions, onboarding, etc.)
 *
 * Usage:
 * Wrap your app with AppInitializationProvider in the provider hierarchy.
 * Use AppGate component to conditionally render content based on initialization state.
 *
 * Extending for new requirements:
 * 1. Add new state variables (e.g., configLoaded, permissionsLoaded)
 * 2. Add async resolution logic in initializeApp function
 * 3. Update the interface and provider value
 * 4. Use the state in components via useAppInitialization hook
 */

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useAuth } from "./AuthContext";
import { usePathname, useRouter } from "next/navigation";
import { getPostAuthRedirect } from "../../lib/enrollment-intent";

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
  const [isInitializing, setIsInitializing] = useState(true);
  const [initializationError, setInitializationError] = useState<string | null>(
    null
  );
  const [configLoaded, setConfigLoaded] = useState(false);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);
  const [onboardingStatusLoaded, setOnboardingStatusLoaded] = useState(false);
  const auth = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const initializeApp = async () => {
      try {
        setIsInitializing(true);
        setInitializationError(null);

        // Wait for auth context to be ready
        // The auth context initializes synchronously from localStorage,
        // but we can add async validation here if needed

        // TODO: Add token validation by calling an API endpoint
        // For example: verify the token is still valid with the backend
        // const isValidToken = await validateToken(auth.token);

        // For now, we'll assume the token from localStorage is valid
        // In production, you should validate the token with your API

        // Additional async operations can be added here:
        // - Load app configuration
        // Example:
        // try {
        //   const config = await fetch('/api/config').then(r => r.json());
        //   // Process config...
        //   setConfigLoaded(true);
        // } catch (error) {
        //   console.warn('Failed to load config:', error);
        // }

        // - Check user permissions
        // Example:
        // if (auth.token) {
        //   try {
        //     const permissions = await fetch('/api/permissions', {
        //       headers: { Authorization: `Bearer ${auth.token}` }
        //     }).then(r => r.json());
        //     // Process permissions...
        //     setPermissionsLoaded(true);
        //   } catch (error) {
        //     console.warn('Failed to load permissions:', error);
        //   }
        // }

        // - Check onboarding status
        // Example:
        // if (auth.token) {
        //   try {
        //     const onboarding = await fetch('/api/onboarding/status', {
        //       headers: { Authorization: `Bearer ${auth.token}` }
        //     }).then(r => r.json());
        //     // Process onboarding status...
        //     setOnboardingStatusLoaded(true);
        //   } catch (error) {
        //     console.warn('Failed to load onboarding status:', error);
        //   }
        // }

        // Simulate async resolution (remove this in production)
        await new Promise((resolve) => setTimeout(resolve, 100));

        // App initialization complete
        setIsInitializing(false);
      } catch (error) {
        console.error("App initialization failed:", error);
        setInitializationError("Failed to initialize app");
        setIsInitializing(false);
      }
    };

    // Only initialize if we have a pathname (client-side)
    if (pathname) {
      initializeApp();
    }
  }, [pathname]); // Remove auth.token from dependencies since we handle redirects separately

  // Handle redirects after initialization is complete
  useEffect(() => {
    if (isInitializing || initializationError) return;

    const isPublicRoute = pathname === "/" || pathname.startsWith("/auth");
    const isMemberRoute = pathname.startsWith("/member-area");

    if (auth.token && isPublicRoute) {
      // Signed in on the home or auth pages: go where they were headed
      // (?redirect=...), else to their own area by role (/dashboard decides
      // on the server).
      router.replace(getPostAuthRedirect());
    } else if (!auth.token && isMemberRoute) {
      // Unauthenticated user on member route - redirect to login
      router.replace(`/auth/login?redirect=${encodeURIComponent(pathname)}`);
    }
  }, [isInitializing, initializationError, auth.token, pathname, router]);

  return (
    <AppInitializationContext.Provider
      value={{
        isInitializing,
        initializationError,
        configLoaded,
        permissionsLoaded,
        onboardingStatusLoaded,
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
