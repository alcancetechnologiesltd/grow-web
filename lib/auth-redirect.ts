/**
 * Where sign-in may send someone afterwards (?redirect=). Only our own pages:
 * a path on this site, or a page on the hub or the learning site. Anything
 * else could send a freshly signed-in user to another site.
 */
export const REDIRECT_ORIGINS = [
  "https://grow.alcance.ng",
  "https://lms.alcance.ng",
];

/** ASCII control characters (URL parsers drop tabs and newlines) and "\\". */
const UNSAFE_CHARS = /[\u0000-\u001f\u007f\\]/;

/**
 * `target` as a safe place to go after sign-in, or null when it isn't one.
 * Pure (no window), so it can be tested on its own.
 *
 * - A path must start with a single "/" and stay on this site: "//evil",
 *   "/\evil" and anything with a backslash or a control character is
 *   rejected, also when percent-encoded (browsers treat "\" like "/").
 * - A full URL must be https on one of `origins` (exact origin: no other
 *   port, no user:password@).
 */
export function safeRedirect(
  target: string | null | undefined,
  origins: readonly string[] = REDIRECT_ORIGINS,
): string | null {
  if (typeof target !== "string" || target.length > 2048) return null;
  // No leading or trailing whitespace (URL parsers strip it).
  if (target === "" || target.trim() !== target) return null;
  // The raw value and up to three layers of percent-decoding must all be
  // free of backslashes and control characters, and a path must
  // never turn into "//host".
  const isPath = target.startsWith("/");
  let layer = target;
  for (let i = 0; i <= 3; i++) {
    if (UNSAFE_CHARS.test(layer)) return null;
    if (isPath && layer.startsWith("//")) return null;
    let next: string;
    try {
      next = decodeURIComponent(layer);
    } catch {
      return null; // malformed encoding
    }
    if (next === layer) break;
    layer = next;
  }

  if (isPath) {
    // Resolve against a placeholder origin: the result must stay on it.
    const base = "https://same-site.invalid";
    let url: URL;
    try {
      url = new URL(target, base);
    } catch {
      return null;
    }
    if (url.origin !== base) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  }

  let url: URL;
  try {
    url = new URL(target);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" || url.username || url.password) return null;
  if (!origins.includes(url.origin)) return null;
  return url.href;
}

/**
 * `path` with the current page's ?redirect= carried over, so someone sent to
 * sign in from the LMS (or a checkout) still ends up there after switching to
 * sign-up, verification or password reset. An unsafe redirect is dropped.
 */
export function keepRedirect(path: string): string {
  if (typeof window === "undefined") return path;
  const redirect = safeRedirect(
    new URLSearchParams(window.location.search).get("redirect"),
  );
  if (!redirect) return path;
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}redirect=${encodeURIComponent(redirect)}`;
}
