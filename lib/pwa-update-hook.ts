/**
 * PWA Update Detection Hook
 *
 * Detects when a new Service Worker takes control and notifies the app.
 * Uses a soft update strategy - never forces reloads, always asks user first.
 *
 * SAFETY:
 * - Only runs on client
 * - Listens for controllerchange event
 * - Never auto-reloads
 * - Tracks update availability
 */

import { useEffect, useState } from "react";
import { hasVersionChanged, markVersionSeen } from "./pwa-version";

/** Development-only logging; silent in production. */
function debugLog(...args: unknown[]) {
  if (process.env.NODE_ENV !== "production") console.log(...args);
}

interface UsePWAUpdateReturn {
  updateAvailable: boolean;
  applyUpdate: () => void;
  dismissUpdate: () => void;
}

const UPDATE_AVAILABLE_KEY = "pwa_update_available";
const UPDATE_DISMISSED_KEY = "pwa_update_dismissed";

/**
 * Hook to detect and handle PWA updates
 *
 * @returns {UsePWAUpdateReturn} Update state and control methods
 */
export function usePWAUpdate(): UsePWAUpdateReturn {
  const [updateAvailable, setUpdateAvailable] = useState(false);

  useEffect(() => {
    // Only run on client
    if (typeof window === "undefined") return;

    // Only run if Service Workers are supported
    if (!("serviceWorker" in navigator)) return;

    // Check if update was already dismissed this session
    const checkDismissed = () => {
      try {
        return sessionStorage.getItem(UPDATE_DISMISSED_KEY) === "true";
      } catch {
        return false;
      }
    };

    // Check if there's a pending update from previous detection
    const checkPendingUpdate = () => {
      try {
        return localStorage.getItem(UPDATE_AVAILABLE_KEY) === "true";
      } catch {
        return false;
      }
    };

    // If update was dismissed this session, don't show again
    if (checkDismissed()) {
      return;
    }

    // Check for pending update from previous session
    if (checkPendingUpdate()) {
      setUpdateAvailable(true);
    }

    // Listen for Service Worker controller changes
    // This fires when a new SW takes control
    const handleControllerChange = () => {
      debugLog("[PWA Update] New service worker activated");

      // Check if version changed as additional signal
      const versionChanged = hasVersionChanged();

      if (versionChanged) {
        debugLog("[PWA Update] App version changed");
      }

      // Mark update as available
      try {
        localStorage.setItem(UPDATE_AVAILABLE_KEY, "true");
      } catch (error) {
        console.warn("Failed to persist update state:", error);
      }

      // Show update notification (unless dismissed)
      if (!checkDismissed()) {
        setUpdateAvailable(true);
      }
    };

    navigator.serviceWorker.addEventListener(
      "controllerchange",
      handleControllerChange
    );

    // Also check on registration updates
    navigator.serviceWorker.ready.then((registration) => {
      // Listen for updates to the service worker
      registration.addEventListener("updatefound", () => {
        const newWorker = registration.installing;

        if (newWorker) {
          debugLog("[PWA Update] New service worker installing");

          newWorker.addEventListener("statechange", () => {
            if (
              newWorker.state === "installed" &&
              navigator.serviceWorker.controller
            ) {
              debugLog("[PWA Update] New service worker installed");
              // Update will be available after it activates
              // controllerchange will handle the notification
            }
          });
        }
      });
    });

    return () => {
      navigator.serviceWorker.removeEventListener(
        "controllerchange",
        handleControllerChange
      );
    };
  }, []);

  /**
   * Apply the update by reloading the page
   * Only called after explicit user consent
   */
  const applyUpdate = () => {
    try {
      // Clear update state
      localStorage.removeItem(UPDATE_AVAILABLE_KEY);
      sessionStorage.removeItem(UPDATE_DISMISSED_KEY);

      // Mark current version as seen
      markVersionSeen();

      // Reload the page to apply update
      window.location.reload();
    } catch (error) {
      console.error("[PWA Update] Failed to apply update:", error);
    }
  };

  /**
   * Dismiss the update notification
   * User can apply it later or on next session
   */
  const dismissUpdate = () => {
    try {
      // Mark as dismissed for this session
      sessionStorage.setItem(UPDATE_DISMISSED_KEY, "true");

      // Keep it in localStorage for next session
      // User can still see it on next app open

      // Hide the notification
      setUpdateAvailable(false);
    } catch (error) {
      console.error("[PWA Update] Failed to dismiss update:", error);
      setUpdateAvailable(false);
    }
  };

  return {
    updateAvailable,
    applyUpdate,
    dismissUpdate,
  };
}
