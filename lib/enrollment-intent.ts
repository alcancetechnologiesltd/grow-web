/**
 * Enrollment Intent Utility
 *
 * Handles intent-preserving authentication for course enrollment.
 * Ensures users reach the checkout page after authentication, even if they
 * need to sign up or log in first.
 *
 * Pattern: Next.js Intent-Preserving Auth Redirect for Enrollment
 */

const INTENT_KEY = "postAuthRedirect";

/**
 * Store the enrollment intent in sessionStorage
 * @param courseId - The ID of the course to enroll in
 */
export function storeEnrollmentIntent(courseId: string): void {
  if (typeof window === "undefined") return;

  const checkoutUrl = `/courses/checkout?courseId=${encodeURIComponent(
    courseId
  )}`;

  try {
    sessionStorage.setItem(INTENT_KEY, checkoutUrl);
    console.log("[Enrollment Intent] Stored intent:", checkoutUrl);
  } catch (error) {
    console.warn("Failed to store enrollment intent:", error);
  }
}

/**
 * Get the stored enrollment intent (post-auth redirect URL)
 * @returns The stored redirect URL or null if none exists
 */
export function getEnrollmentIntent(): string | null {
  if (typeof window === "undefined") return null;

  try {
    return sessionStorage.getItem(INTENT_KEY);
  } catch (error) {
    console.warn("Failed to retrieve enrollment intent:", error);
    return null;
  }
}

/**
 * Clear the stored enrollment intent
 */
export function clearEnrollmentIntent(): void {
  if (typeof window === "undefined") return;

  try {
    const intent = sessionStorage.getItem(INTENT_KEY);
    sessionStorage.removeItem(INTENT_KEY);
    console.log("[Enrollment Intent] Cleared intent:", intent);
  } catch (error) {
    console.warn("Failed to clear enrollment intent:", error);
  }
}

/**
 * Check if there is a pending enrollment intent
 * @returns True if an intent exists, false otherwise
 */
export function hasEnrollmentIntent(): boolean {
  return getEnrollmentIntent() !== null;
}

/**
 * Get the redirect URL to use after successful authentication.
 * Priority order:
 * 1. Redirect query parameter (from 401 unauthorized redirects)
 * 2. Enrollment intent from sessionStorage (from course enrollment flow)
 * 3. Default redirect (typically /member-area)
 *
 * @param defaultRedirect - The default URL to redirect to if no intent exists (default: "/dashboard", which redirects by role)
 * @returns The URL to redirect to after authentication
 */
/**
 * Only follow redirects to our own pages: relative paths, or https URLs on
 * alcance.ng (e.g. the LMS). Anything else could send users to another site.
 */
export function isSafeRedirect(target: string): boolean {
  if (target.startsWith("/") && !target.startsWith("//")) return true;
  try {
    const url = new URL(target);
    return (
      url.protocol === "https:" &&
      (url.hostname === "alcance.ng" || url.hostname.endsWith(".alcance.ng"))
    );
  } catch {
    return false;
  }
}

export function getPostAuthRedirect(
  // /dashboard redirects on the server to the user's own area by role.
  defaultRedirect: string = "/dashboard"
): string {
  // Check for redirect query parameter first (highest priority)
  if (typeof window !== "undefined") {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const redirectParam = urlParams.get("redirect");
      if (redirectParam && isSafeRedirect(redirectParam)) {
        console.log(
          "[Enrollment Intent] Using redirect query parameter:",
          redirectParam
        );
        return redirectParam;
      }
    } catch (error) {
      console.warn("Failed to parse redirect query parameter:", error);
    }
  }

  // Check for enrollment intent (second priority)
  const intent = getEnrollmentIntent();
  const redirectUrl = intent || defaultRedirect;
  console.log("[Enrollment Intent] Post-auth redirect:", {
    intent,
    redirectUrl,
    hasIntent: !!intent,
  });
  return redirectUrl;
}

/**
 * Handle enrollment click - checks authentication and stores intent if needed
 * This is a client-side only function that should be called from components
 *
 * @param courseId - The ID of the course to enroll in
 * @param isAuthenticated - Whether the user is currently authenticated
 * @param onAuthenticated - Callback to execute if user is already authenticated
 * @param onNeedsAuth - Callback to execute if user needs to authenticate
 */
export function handleEnrollmentClick(
  courseId: string,
  isAuthenticated: boolean,
  onAuthenticated: (checkoutUrl: string) => void,
  onNeedsAuth: () => void
): void {
  const checkoutUrl = `/courses/checkout?courseId=${encodeURIComponent(
    courseId
  )}`;

  if (isAuthenticated) {
    // User is already authenticated - go directly to checkout
    onAuthenticated(checkoutUrl);
  } else {
    // User needs to authenticate - store intent and trigger auth flow
    storeEnrollmentIntent(courseId);
    onNeedsAuth();
  }
}

/**
 * Navigate to signup with enrollment intent preserved in URL
 * Alternative approach that uses URL parameters instead of sessionStorage
 *
 * @param courseId - The ID of the course to enroll in
 * @returns The signup URL with next parameter
 */
export function getSignupUrlWithIntent(courseId: string): string {
  const checkoutUrl = `/courses/checkout?courseId=${encodeURIComponent(
    courseId
  )}`;
  return `/auth/signup?next=${encodeURIComponent(checkoutUrl)}`;
}

/**
 * Navigate to login with enrollment intent preserved in URL
 * Alternative approach that uses URL parameters instead of sessionStorage
 *
 * @param courseId - The ID of the course to enroll in
 * @returns The login URL with next parameter
 */
export function getLoginUrlWithIntent(courseId: string): string {
  const checkoutUrl = `/courses/checkout?courseId=${encodeURIComponent(
    courseId
  )}`;
  return `/auth/login?next=${encodeURIComponent(checkoutUrl)}`;
}
