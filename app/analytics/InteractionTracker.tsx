"use client";

import { useEffect } from "react";
import {
  trackClick,
  trackButtonClick,
  trackLinkClick,
  trackOutboundLink,
  trackEvent,
} from "./eventTracking";

/**
 * InteractionTracker Component
 * Automatically tracks clicks on buttons, links, and other interactive elements
 */
export default function InteractionTracker() {
  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      // Find the closest clickable element (button, a, or elements with onClick)
      const clickableElement = target.closest("button, a, [role='button']");

      if (!clickableElement) return;

      // If element has explicit GA data attributes, send a named event and skip generic mapping
      const gaEvent = (clickableElement as HTMLElement).dataset?.gaEvent;
      const gaLabel = (clickableElement as HTMLElement).dataset?.gaLabel;
      if (gaEvent) {
        try {
          trackEvent(gaEvent, {
            label: gaLabel,
            element_type: clickableElement.tagName.toLowerCase(),
            element_id: clickableElement.id || undefined,
            page_location: window.location.href,
          });
        } catch (err) {}
        return;
      }

      const tagName = clickableElement.tagName.toLowerCase();
      const elementId = clickableElement.id;
      const elementText = clickableElement.textContent?.trim() || "";
      const elementClasses = clickableElement.className;

      // Track button clicks
      if (
        tagName === "button" ||
        clickableElement.getAttribute("role") === "button"
      ) {
        trackButtonClick(elementId, elementText, {
          classes: elementClasses,
        });
      }

      // Track link clicks
      if (tagName === "a") {
        const anchor = clickableElement as HTMLAnchorElement;
        const href = anchor.href;
        const isExternal =
          !!href &&
          (href.startsWith("http") || href.startsWith("//")) &&
          !href.includes(window.location.hostname);

        if (isExternal) {
          trackOutboundLink(href, elementText);
        } else {
          trackLinkClick(href, elementText, isExternal);
        }
      }

      // Track all clicks for general analytics
      trackClick(tagName, elementId, elementText, {
        classes: elementClasses,
      });
    };

    // Track form submissions
    const handleFormSubmit = (event: SubmitEvent) => {
      const form = event.target as HTMLFormElement;
      const formId = form.id || form.name || "unnamed_form";

      // Import and use trackFormInteraction
      import("./eventTracking").then(({ trackFormInteraction }) => {
        trackFormInteraction(formId, "submit");
      });
    };

    // Track form focus (user starts filling a form)
    const handleFormFocus = (event: FocusEvent) => {
      const target = event.target as HTMLElement;
      const form = target.closest("form");

      if (form && !form.dataset.gaTracked) {
        form.dataset.gaTracked = "true";
        const formId = form.id || form.name || "unnamed_form";

        import("./eventTracking").then(({ trackFormInteraction }) => {
          trackFormInteraction(formId, "start");
        });
      }
    };

    // Add event listeners
    document.addEventListener("click", handleClick, { passive: true });
    document.addEventListener("submit", handleFormSubmit);
    document.addEventListener("focus", handleFormFocus, {
      capture: true,
      passive: true,
    });

    // Cleanup
    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("submit", handleFormSubmit);
      document.removeEventListener("focus", handleFormFocus, {
        capture: true,
      } as any);
    };
  }, []);

  return null;
}
