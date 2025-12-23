export type Consent = "granted" | "denied" | "unset";
export const CONSENT_KEY = "ga_consent";

export function getConsentFromCookie(): Consent {
  if (typeof document === "undefined") return "unset";
  const match = document.cookie.match(
    new RegExp("(^|;)\\s*" + CONSENT_KEY + "=([^;]+)")
  );
  return match ? (decodeURIComponent(match[2]) as Consent) : "unset";
}

export function setConsentCookie(value: Consent) {
  if (typeof document === "undefined") return;
  const maxAge = 365 * 24 * 60 * 60; // 1 year
  document.cookie = `${CONSENT_KEY}=${encodeURIComponent(
    value
  )};path=/;max-age=${maxAge};SameSite=Lax`;
  // Expose a global for quick checks and dispatch change events
  (window as any).__GA_CONSENT = value;
  window.dispatchEvent(new CustomEvent("ga_consent_change", { detail: value }));
}

export function clearConsentCookie() {
  if (typeof document === "undefined") return;
  document.cookie = `${CONSENT_KEY}=;path=/;max-age=0`;
  (window as any).__GA_CONSENT = "unset";
  window.dispatchEvent(
    new CustomEvent("ga_consent_change", { detail: "unset" })
  );
}
