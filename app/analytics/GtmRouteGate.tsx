"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { NO_ANALYTICS_PATH } from "./Analytics";

declare global {
  interface Window {
    __growStartGtm?: () => void;
  }
}

/**
 * Starts Google Tag Manager once the visitor moves on from an /auth page in
 * the app (the head script skips it there; see Analytics.tsx). Does nothing
 * once it has started.
 */
export default function GtmRouteGate() {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname && !NO_ANALYTICS_PATH.test(pathname)) {
      window.__growStartGtm?.();
    }
  }, [pathname]);
  return null;
}
