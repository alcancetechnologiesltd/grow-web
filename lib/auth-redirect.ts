/**
 * `path` with the current page's ?redirect= carried over, so someone sent to
 * sign in from the LMS (or a checkout) still ends up there after switching to
 * sign-up, verification or password reset.
 */
export function keepRedirect(path: string): string {
  if (typeof window === "undefined") return path;
  const redirect = new URLSearchParams(window.location.search).get("redirect");
  if (!redirect) return path;
  const sep = path.includes("?") ? "&" : "?";
  return `${path}${sep}redirect=${encodeURIComponent(redirect)}`;
}
