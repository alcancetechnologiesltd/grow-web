"use client";

import { useEffect, useRef } from "react";
import { trackScrollDepth } from "./eventTracking";

/**
 * ScrollTracker Component
 * Tracks scroll depth milestones (25%, 50%, 75%, 90%, 100%)
 */
export default function ScrollTracker() {
  const scrollMilestones = useRef(new Set<number>());

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const windowHeight = window.innerHeight;
          const documentHeight = document.documentElement.scrollHeight;
          const scrollTop =
            window.scrollY || document.documentElement.scrollTop;
          const scrollPercentage = Math.round(
            (scrollTop / (documentHeight - windowHeight)) * 100
          );

          // Track milestones at 25%, 50%, 75%, 90%, and 100%
          const milestones = [25, 50, 75, 90, 100];

          milestones.forEach((milestone) => {
            if (
              scrollPercentage >= milestone &&
              !scrollMilestones.current.has(milestone)
            ) {
              scrollMilestones.current.add(milestone);
              trackScrollDepth(milestone);
            }
          });

          ticking = false;
        });

        ticking = true;
      }
    };

    // Add scroll event listener
    window.addEventListener("scroll", handleScroll, { passive: true });

    // Cleanup
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Reset milestones when pathname changes (handled by the useEffect dependency)
  useEffect(() => {
    scrollMilestones.current.clear();
  }, []);

  return null;
}
