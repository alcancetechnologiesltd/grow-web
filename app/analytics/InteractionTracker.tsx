"use client";

import { useEffect } from "react";
import { trackEvent } from "./eventTracking";

/**
 * Sends a GA4 event for clicks on elements marked with data-ga-event, e.g.
 * <a data-ga-event="cta_click" data-ga-label="hero_browse_courses">.
 *
 * Only marked elements are tracked: GA4's enhanced measurement already
 * records page views, scrolls, outbound links, file downloads and forms,
 * and logging every click would bury the clicks that matter.
 */
export default function InteractionTracker() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const el = (event.target as HTMLElement | null)?.closest<HTMLElement>(
        "[data-ga-event]",
      );
      const name = el?.dataset.gaEvent;
      if (!el || !name) return;
      trackEvent(name, {
        label: el.dataset.gaLabel,
        link_url: el instanceof HTMLAnchorElement ? el.href : undefined,
        link_text: el.textContent?.trim().slice(0, 100) || undefined,
      });
    };
    document.addEventListener("click", handleClick, { passive: true });
    return () => document.removeEventListener("click", handleClick);
  }, []);

  return null;
}
