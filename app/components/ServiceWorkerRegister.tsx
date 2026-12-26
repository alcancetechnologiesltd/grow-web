"use client";

import { useEffect } from "react";

/**
 * Registers the service worker (public/sw.js, built by next-pwa). next-pwa's
 * own `register: true` adds its script to the Pages Router entry only, which
 * App Router pages never load, so without this the worker never installs.
 */
export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;
    const register = () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .catch(() => undefined);
    };
    // After load, so it doesn't compete with the page for bandwidth.
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);
  return null;
}
