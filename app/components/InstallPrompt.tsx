"use client";

import { useEffect, useState } from "react";
import { trackEvent, trackButtonClick } from "../analytics/eventTracking";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform?: string }>;
};

const LOCAL_DISMISS_KEY = "pwa_install_dismissed";
const LOCAL_INSTALLED_KEY = "pwa_installed";

function isIos() {
  if (typeof navigator === "undefined") return false;
  return /iphone|ipad|ipod/i.test(navigator.userAgent);
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [visible, setVisible] = useState(false);
  const [showIosHelp, setShowIosHelp] = useState(false);
  const [installed, setInstalled] = useState(false);

  function isInstalledCheck() {
    if (typeof window === "undefined") return false;
    try {
      if (
        window.matchMedia &&
        window.matchMedia("(display-mode: standalone)").matches
      ) {
        return true;
      }
    } catch (e) {}
    try {
      if ((window as any).navigator?.standalone) return true;
    } catch (e) {}
    try {
      return localStorage.getItem(LOCAL_INSTALLED_KEY) === "1";
    } catch (e) {
      return false;
    }
  }

  // (Removed debug trigger that forced the prompt via URL param)

  useEffect(() => {
    // Hide if already installed or dismissed
    try {
      const dismissed = localStorage.getItem(LOCAL_DISMISS_KEY) === "1";
      const already = localStorage.getItem(LOCAL_INSTALLED_KEY) === "1";
      if (dismissed || already) return;
    } catch (e) {}

    function beforeInstall(e: Event) {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      setVisible(true);
    }

    function onAppInstalled() {
      try {
        localStorage.setItem(LOCAL_INSTALLED_KEY, "1");
      } catch (e) {}
      try {
        trackEvent("pwa_installed", { method: "appinstalled_event" });
      } catch (e) {}
      setInstalled(true);
      setVisible(false);
      setDeferredPrompt(null);
    }

    window.addEventListener(
      "beforeinstallprompt",
      beforeInstall as EventListener
    );
    window.addEventListener("appinstalled", onAppInstalled as EventListener);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        beforeInstall as EventListener
      );
      window.removeEventListener(
        "appinstalled",
        onAppInstalled as EventListener
      );
    };
  }, []);

  useEffect(() => {
    if (isIos()) {
      // iOS never fires beforeinstallprompt; show manual instructions if not dismissed
      try {
        const dismissed = localStorage.getItem(LOCAL_DISMISS_KEY) === "1";
        const already = localStorage.getItem(LOCAL_INSTALLED_KEY) === "1";
        if (!dismissed && !already) setVisible(true);
      } catch (e) {}
    }
  }, []);

  useEffect(() => {
    if (isInstalledCheck()) {
      setInstalled(true);
      setVisible(false);
      return;
    }

    const mm =
      typeof window !== "undefined"
        ? window.matchMedia?.("(display-mode: standalone)")
        : null;
    const onChange = () => {
      if (isInstalledCheck()) {
        setInstalled(true);
        setVisible(false);
      }
    };

    try {
      if (mm) {
        // modern API
        mm.addEventListener?.("change", onChange);
        // fallback for older browsers
        (mm as any).addListener?.(onChange);
      }
    } catch (e) {}

    try {
      document.addEventListener?.("visibilitychange", onChange);
      window.addEventListener?.("focus", onChange);
    } catch (e) {}

    return () => {
      try {
        if (mm) {
          mm.removeEventListener?.("change", onChange);
          (mm as any).removeListener?.(onChange);
        }
      } catch (e) {}
      try {
        document.removeEventListener?.("visibilitychange", onChange);
        window.removeEventListener?.("focus", onChange);
      } catch (e) {}
    };
  }, []);

  async function handleInstall() {
    if (!deferredPrompt) {
      // Fallback: show iOS instructions
      try {
        trackEvent("pwa_install_attempt", {
          method: isIos() ? "ios_manual" : "fallback",
        });
      } catch (e) {}
      setShowIosHelp(true);
      return;
    }
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        try {
          localStorage.setItem(LOCAL_INSTALLED_KEY, "1");
        } catch (e) {}
        try {
          trackEvent("pwa_installed", { method: "prompt_accept" });
        } catch (e) {}
        setInstalled(true);
        setVisible(false);
      } else {
        // user dismissed prompt; optionally remember dismissal for a while
        try {
          localStorage.setItem(LOCAL_DISMISS_KEY, "1");
        } catch (e) {}
        try {
          trackEvent("pwa_install_dismissed", { method: "prompt_dismiss" });
        } catch (e) {}
        setVisible(false);
      }
    } catch (err) {
      console.error("PWA prompt error", err);
    }
  }

  function handleDismiss() {
    try {
      localStorage.setItem(LOCAL_DISMISS_KEY, "1");
    } catch (e) {}
    try {
      trackEvent("pwa_install_dismissed", { method: "manual_dismiss" });
    } catch (e) {}
    setVisible(false);
    setShowIosHelp(false);
  }

  if (!visible || installed) return null;

  return (
    <div className="fixed top-6 right-6 z-50">
      {!showIosHelp ? (
        <div className="flex items-center gap-2">
          <button
            onClick={handleInstall}
            className="px-4 py-2 rounded bg-[#D84315] text-white shadow"
          >
            Install app
          </button>
          <button
            onClick={() => setShowIosHelp(true)}
            className="px-3 py-2 rounded border"
          >
            How?
          </button>
          <button
            onClick={handleDismiss}
            aria-label="Dismiss install prompt"
            className="px-2 py-2 text-sm text-gray-500"
          >
            ×
          </button>
        </div>
      ) : (
        <div className="max-w-xs p-4 rounded shadow bg-white text-black">
          <div className="mb-2 font-semibold">Add Grow to your Home Screen</div>
          {isIos() ? (
            <ol className="list-decimal ml-5">
              <li>Open Safari menu (Share button)</li>
              <li>Tap "Add to Home Screen"</li>
              <li>Confirm — the app will appear on your home screen</li>
            </ol>
          ) : (
            <p>Use your browser UI to add the app to the home screen.</p>
          )}
          <div className="flex gap-2 mt-3 justify-end">
            <button
              onClick={handleInstall}
              className="px-3 py-1 rounded bg-black text-white"
            >
              Try install
            </button>
            <button
              onClick={handleDismiss}
              className="px-3 py-1 rounded border"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
