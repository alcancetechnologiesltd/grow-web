/**
 * PWA Install Gate Component
 *
 * Auth-aware component that prompts authenticated users to install the PWA.
 *
 * KEY FEATURES:
 * - Only shows after user authentication
 * - Never shows on login/signup pages
 * - Respects user dismissal
 * - Detects if already installed
 * - Handles iOS fallback gracefully
 * - Production-only functionality
 *
 * MOUNT LOCATION:
 * - Member area layout (post-authentication)
 * - Dashboard layout
 * - Protected routes only
 *
 * NEVER mount at:
 * - Root layout
 * - Auth pages
 * - Public pages
 */

"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Download, X } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { usePWAInstall } from "../../lib/pwa-install-hook";
import {
  isPWAInstalled,
  isIOS,
  isProductionEnvironment,
} from "../../lib/pwa-detection";
import {
  shouldShowInstallPrompt,
  markInstallDismissed,
} from "../../lib/pwa-persistence";
import IOSInstallPrompt from "./IOSInstallPrompt";

// Routes where install prompt should NEVER appear
const EXCLUDED_ROUTES = [
  "/auth/login",
  "/auth/signup",
  "/auth/forgot-password",
  "/auth/verify-email",
  "/login",
  "/signup",
  "/forgot-password",
];

export default function PWAInstallGate() {
  const { user, signedIn, authReady } = useAuth();
  const pathname = usePathname();
  const { isInstallSupported, triggerInstall } = usePWAInstall();

  const [showPrompt, setShowPrompt] = useState(false);
  const [showIOSPrompt, setShowIOSPrompt] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Check if we should show the install prompt
  useEffect(() => {
    // Only run on client
    if (typeof window === "undefined") return;

    // Only in production
    if (!isProductionEnvironment()) {
      return;
    }

    // User must be authenticated (once the stored session has been read)
    if (!authReady || !user || !signedIn) {
      return;
    }

    // Never show on excluded routes
    if (EXCLUDED_ROUTES.some((route) => pathname?.startsWith(route))) {
      return;
    }

    // Don't show if already installed
    if (isPWAInstalled()) {
      return;
    }

    // Check persistence layer
    if (!shouldShowInstallPrompt()) {
      return;
    }

    // Delay prompt slightly to avoid jarring UX
    const timer = setTimeout(() => {
      if (isIOS()) {
        // Show iOS-specific instructions
        setShowIOSPrompt(true);
      } else if (isInstallSupported) {
        // Show standard install prompt
        setShowPrompt(true);
      }
    }, 2000); // 2 second delay after page load

    return () => clearTimeout(timer);
  }, [authReady, user, signedIn, pathname, isInstallSupported]);

  // Handle install button click
  const handleInstall = async () => {
    setIsLoading(true);

    try {
      const accepted = await triggerInstall();

      if (accepted) {
        // User accepted - hide prompt
        setShowPrompt(false);
      } else {
        // User dismissed - hide and mark
        setShowPrompt(false);
        markInstallDismissed();
      }
    } catch (error) {
      console.error("[PWA] Install error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle dismiss
  const handleDismiss = () => {
    setShowPrompt(false);
    markInstallDismissed();
  };

  // Handle iOS dismiss
  const handleIOSDismiss = () => {
    setShowIOSPrompt(false);
    markInstallDismissed();
  };

  // Show iOS-specific prompt
  if (showIOSPrompt) {
    return <IOSInstallPrompt onClose={handleIOSDismiss} />;
  }

  // Don't render anything if prompt shouldn't show
  if (!showPrompt) {
    return null;
  }

  // Standard install prompt (Chrome, Edge, Android)
  return (
    <div className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-md sm:left-auto sm:right-4">
      <div className="rounded-lg bg-white p-4 shadow-2xl ring-1 ring-[#BF360C]/10">
        {/* Close button */}
        <button
          onClick={handleDismiss}
          className="absolute right-2 top-2 rounded-full p-1 hover:bg-[#BF360C]/10"
          aria-label="Close"
        >
          <X className="h-4 w-4 text-[#BF360C]" />
        </button>

        {/* Content */}
        <div className="flex items-start gap-4 pr-6">
          <div className="shrink-0 rounded-full bg-[#BF360C]/10 p-3">
            <Download className="h-6 w-6 text-[#BF360C]" />
          </div>

          <div className="flex-1">
            <h3 className="text-sm font-semibold text-[#BF360C]">
              Install Grow App
            </h3>
            <p className="mt-1 text-xs text-gray-600">
              Get quick access to your courses anytime. Install our app for a
              better experience.
            </p>

            {/* Action buttons */}
            <div className="mt-3 flex gap-2">
              <button
                onClick={handleInstall}
                disabled={isLoading}
                className="rounded-lg bg-[#BF360C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#9a2a08] disabled:opacity-50"
              >
                {isLoading ? "Installing..." : "Install"}
              </button>
              <button
                onClick={handleDismiss}
                className="rounded-lg px-4 py-2 text-xs text-[#BF360C] hover:bg-[#BF360C]/10"
              >
                Not now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
