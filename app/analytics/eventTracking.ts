/**
 * Google Analytics 4 event tracking (the Google tag is loaded by GTM)
 * Provides functions for tracking user interactions, scrolls, clicks, and custom events
 */

import { GA_MEASUREMENT_ID } from "./Analytics";

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

/**
 * True once the visitor has accepted analytics and the Google tag (loaded by
 * Google Tag Manager) is available. Events are only sent with consent.
 */
export const isGAReady = (): boolean => {
  if (typeof window === "undefined") return false;
  const consent = ((): string => {
    const match = document.cookie.match(/(^|;)\s*ga_consent=([^;]+)/);
    return match ? match[2] : "unset";
  })();
  return consent === "granted" && typeof window.gtag === "function";
};

/** Send a custom event to the GA4 property (through GTM's Google tag). */
export const trackEvent = (
  eventName: string,
  eventParams?: Record<string, any>
) => {
  if (!isGAReady()) return;
  window.gtag!("event", eventName, {
    ...eventParams,
    send_to: GA_MEASUREMENT_ID,
  });
};

/**
 * Track scroll depth milestone
 */
export const trackScrollDepth = (depth: number) => {
  trackEvent("scroll_depth", {
    scroll_depth: depth,
    page_location: window.location.href,
    page_title: document.title,
  });
};

/**
 * Track click events with element details
 */
export const trackClick = (
  elementType: string,
  elementId?: string,
  elementText?: string,
  additionalParams?: Record<string, any>
) => {
  trackEvent("click", {
    element_type: elementType,
    element_id: elementId,
    element_text: elementText?.substring(0, 100), // Limit text length
    page_location: window.location.href,
    ...additionalParams,
  });
};

/**
 * Track button clicks
 */
export const trackButtonClick = (
  buttonId?: string,
  buttonText?: string,
  additionalParams?: Record<string, any>
) => {
  trackEvent("button_click", {
    button_id: buttonId,
    button_text: buttonText?.substring(0, 100),
    page_location: window.location.href,
    ...additionalParams,
  });
};

/**
 * Track link clicks
 */
export const trackLinkClick = (
  href: string,
  linkText?: string,
  isExternal?: boolean
) => {
  trackEvent("link_click", {
    link_url: href,
    link_text: linkText?.substring(0, 100),
    is_external: isExternal,
    page_location: window.location.href,
  });
};

/**
 * Track form interactions
 */
export const trackFormInteraction = (
  formId: string,
  action: "start" | "submit" | "error",
  additionalParams?: Record<string, any>
) => {
  trackEvent("form_interaction", {
    form_id: formId,
    form_action: action,
    page_location: window.location.href,
    ...additionalParams,
  });
};

/**
 * Track video interactions
 */
export const trackVideoInteraction = (
  action: "play" | "pause" | "complete" | "progress",
  videoTitle?: string,
  progress?: number
) => {
  trackEvent("video_interaction", {
    video_action: action,
    video_title: videoTitle,
    video_progress: progress,
    page_location: window.location.href,
  });
};

/**
 * Track search queries
 */
export const trackSearch = (searchTerm: string, resultsCount?: number) => {
  trackEvent("search", {
    search_term: searchTerm,
    results_count: resultsCount,
    page_location: window.location.href,
  });
};

/**
 * Track user engagement time on page
 */
export const trackEngagement = (timeSpent: number) => {
  trackEvent("user_engagement", {
    engagement_time_msec: timeSpent,
    page_location: window.location.href,
    page_title: document.title,
  });
};

/**
 * Track course interactions (specific to your education platform)
 */
export const trackCourseInteraction = (
  action: "view" | "enroll" | "complete" | "start",
  courseId?: string,
  courseTitle?: string
) => {
  trackEvent("course_interaction", {
    course_action: action,
    course_id: courseId,
    course_title: courseTitle,
    page_location: window.location.href,
  });
};

/**
 * Track errors
 */
export const trackError = (
  errorMessage: string,
  errorType?: string,
  fatal?: boolean
) => {
  trackEvent("error", {
    error_message: errorMessage.substring(0, 150),
    error_type: errorType,
    is_fatal: fatal,
    page_location: window.location.href,
  });
};

/**
 * Track file downloads
 */
export const trackDownload = (fileName: string, fileType?: string) => {
  trackEvent("file_download", {
    file_name: fileName,
    file_type: fileType,
    page_location: window.location.href,
  });
};

/**
 * Track outbound links
 */
export const trackOutboundLink = (url: string, linkText?: string) => {
  trackEvent("outbound_link", {
    link_url: url,
    link_text: linkText?.substring(0, 100),
    page_location: window.location.href,
  });
};
