"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function RouteTracker() {
  const pathname = usePathname();

  useEffect(() => {
    const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
    if (!GA_ID) return;
    // Check consent before sending any analytics hits
    const consent =
      (window as any).__GA_CONSENT ||
      ((): string => {
        const match = document.cookie.match(/(^|;)\s*ga_consent=([^;]+)/);
        return match ? match[2] : "unset";
      })();
    if (consent !== "granted") return;
    if ((window as any).gtag) {
      (window as any).gtag("config", GA_ID, { page_path: pathname });
    }
  }, [pathname]);

  return null;
}
