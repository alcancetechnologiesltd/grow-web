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
