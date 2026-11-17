/**
 * PWA Install Prompt Hook
 *
 * Custom React hook to capture and manage the beforeinstallprompt event.
 * Provides methods to trigger install and handle user responses.
 */

import { useEffect, useState } from "react";
import { markPWAInstalled, markInstallDismissed } from "./pwa-persistence";

/** Development-only logging; silent in production. */
function debugLog(...args: unknown[]) {
  if (process.env.NODE_ENV !== "production") console.log(...args);
}

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface UsePWAInstallReturn {
  promptEvent: BeforeInstallPromptEvent | null;
  isInstallSupported: boolean;
  triggerInstall: () => Promise<boolean>;
  appInstalled: boolean;
}

/**
 * Hook to manage PWA installation prompt
 * Captures beforeinstallprompt event and provides install trigger
 *
 * @returns {UsePWAInstallReturn} Install prompt state and methods
 */
export function usePWAInstall(): UsePWAInstallReturn {
  const [promptEvent, setPromptEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [appInstalled, setAppInstalled] = useState(false);

  useEffect(() => {
    // Only run on client
    if (typeof window === "undefined") return;

    // Capture the beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      // Prevent the default browser prompt
      e.preventDefault();

      // Store the event for later use
      setPromptEvent(e as BeforeInstallPromptEvent);

      debugLog("[PWA] Install prompt captured");
    };

    // Listen for app installed event
    const handleAppInstalled = () => {
      debugLog("[PWA] App installed");
      markPWAInstalled();
      setAppInstalled(true);
      setPromptEvent(null); // Clear the prompt
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  /**
   * Trigger the PWA install prompt
   * Must be called from a user interaction (click)
   *
   * @returns {Promise<boolean>} True if user accepted, false if dismissed
   */
  const triggerInstall = async (): Promise<boolean> => {
    if (!promptEvent) {
      console.warn("[PWA] No install prompt available");
      return false;
    }

    try {
      // Show the install prompt
      await promptEvent.prompt();

      // Wait for user response
      const { outcome } = await promptEvent.userChoice;

      debugLog(`[PWA] User ${outcome} the install prompt`);

      if (outcome === "accepted") {
        markPWAInstalled();
        setAppInstalled(true);
        return true;
      } else {
        markInstallDismissed();
        return false;
      }
    } catch (error) {
      console.error("[PWA] Error triggering install:", error);
      return false;
    } finally {
      // Clear the prompt after use
      setPromptEvent(null);
    }
  };

  return {
    promptEvent,
    isInstallSupported: promptEvent !== null,
    triggerInstall,
    appInstalled,
  };
}
