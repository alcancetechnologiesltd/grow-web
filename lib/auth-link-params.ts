import { useEffect, useState } from "react";

/**
 * The email address and one-time code that email links carry to
 * /auth/verify-email and /auth/forgot-password.
 *
 * Links put them in the fragment (#email=…&otp=…), which browsers never send
 * to a server or put in a Referer. Links in emails sent before that change
 * use the query (?email=…&otp=…), so the query is still read as a fallback.
 * Either way they are removed from the address bar straight away, so they
 * don't stay in the history or reach any script that reads the URL.
 */
export type AuthLinkParams = { email: string; otp: string };

const KEYS = ["email", "otp"] as const;

/** Reads both forms; the fragment wins. Pure, for testing. */
export function readAuthLinkParams(
  search: string,
  hash: string,
): AuthLinkParams {
  const fromHash = new URLSearchParams(hash.replace(/^#/, ""));
  const fromQuery = new URLSearchParams(search);
  const pick = (key: (typeof KEYS)[number]) =>
    (fromHash.get(key) ?? fromQuery.get(key) ?? "").trim();
  return { email: pick("email"), otp: pick("otp") };
}

/**
 * `pathname + search + hash` without the email and code, or null when there
 * is nothing to remove. Other parameters (e.g. ?redirect=) are kept.
 */
export function withoutAuthLinkParams(
  pathname: string,
  search: string,
  hash: string,
): string | null {
  const query = new URLSearchParams(search);
  const fragment = new URLSearchParams(hash.replace(/^#/, ""));
  const had = KEYS.some((k) => query.has(k) || fragment.has(k));
  if (!had) return null;
  for (const k of KEYS) {
    query.delete(k);
    fragment.delete(k);
  }
  const q = query.toString();
  const f = fragment.toString();
  return `${pathname}${q ? `?${q}` : ""}${f ? `#${f}` : ""}`;
}

/** A fragment for links that open these pages: "#email=…&otp=…". */
export function authLinkFragment(params: Partial<AuthLinkParams>): string {
  const f = new URLSearchParams();
  if (params.email) f.set("email", params.email);
  if (params.otp) f.set("otp", params.otp);
  const s = f.toString();
  return s ? `#${s}` : "";
}

/**
 * The email and code from this page's link, read once in the browser, then
 * cleared from the address bar. Null until read (render nothing until then:
 * the forms take them as initial values).
 */
export function useAuthLinkParams(): AuthLinkParams | null {
  const [params, setParams] = useState<AuthLinkParams | null>(null);
  useEffect(() => {
    const { pathname, search, hash } = window.location;
    // Keep the first read: in development React runs effects twice, and by
    // then the address bar is already clean.
    setParams((prev) => prev ?? readAuthLinkParams(search, hash));
    const clean = withoutAuthLinkParams(pathname, search, hash);
    if (clean) window.history.replaceState(null, "", clean);
  }, []);
  return params;
}
