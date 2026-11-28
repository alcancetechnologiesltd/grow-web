/**
 * The `accessToken` cookie, shared between grow.alcance.ng (hub) and
 * lms.alcance.ng (learning) by scoping it to `.alcance.ng`. On other hosts
 * (localhost, previews) it stays host-only.
 */

const NAME = "accessToken";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function sharedDomain(): string | null {
  if (typeof window === "undefined") return null;
  const host = window.location.hostname;
  return host === "alcance.ng" || host.endsWith(".alcance.ng")
    ? ".alcance.ng"
    : null;
}

export function setAuthCookie(token: string) {
  const domain = sharedDomain();
  document.cookie =
    `${NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${MAX_AGE}; SameSite=Lax; Secure` +
    (domain ? `; Domain=${domain}` : "");
}

export function clearAuthCookie() {
  const domain = sharedDomain();
  // Clear both the shared cookie and any older host-only one.
  document.cookie = `${NAME}=; Path=/; Max-Age=0; SameSite=Lax`;
  if (domain) {
    document.cookie = `${NAME}=; Path=/; Max-Age=0; SameSite=Lax; Domain=${domain}`;
  }
}

export function readAuthCookie(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((c) => c.startsWith(`${NAME}=`));
  if (!match) return null;
  try {
    return decodeURIComponent(match.slice(NAME.length + 1)) || null;
  } catch {
    return null;
  }
}

/**
 * True when a JWT's `exp` has passed (with a little slack for clock skew).
 * Unreadable tokens count as expired. Only a hint: the server decides.
 */
export function tokenExpired(token: string, skewSeconds = 30): boolean {
  try {
    const part = token.split(".")[1];
    if (!part) return true;
    const json = atob(part.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(part.length / 4) * 4, "="));
    const exp = (JSON.parse(json) as { exp?: number }).exp;
    return typeof exp === "number" ? exp * 1000 < Date.now() - skewSeconds * 1000 : false;
  } catch {
    return true;
  }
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
