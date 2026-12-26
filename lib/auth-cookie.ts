/**
 * Client-side session hints. The login token itself lives in httpOnly
 * cookies set by the website's server (see lib/session-cookies.ts); page
 * scripts never see it. The server also sets a readable `signedIn=1`
 * cookie (shared across *.alcance.ng) that only says "a session probably
 * exists" and carries no secret.
 */

const SIGNED_IN = "signedIn";

/** True when the server's `signedIn=1` hint cookie is present. */
export function hasSignedInCookie(): boolean {
  if (typeof document === "undefined") return false;
  return document.cookie
    .split(";")
    .some((c) => c.trim() === `${SIGNED_IN}=1`);
}

/** The server marks a sign-in page it sent someone to because their session died. */
export const SESSION_EXPIRED_PARAM = "session";
export const SESSION_EXPIRED_VALUE = "expired";

export function sessionExpiredInUrl(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return new URLSearchParams(window.location.search).get(SESSION_EXPIRED_PARAM) === SESSION_EXPIRED_VALUE;
  } catch {
    return false;
  }
}
