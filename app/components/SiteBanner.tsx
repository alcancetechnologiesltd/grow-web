import { apiKeyHeaders } from "../../lib/backend";
import { HUB_URL } from "../../lib/lms";
import SiteBannerClient, { type Banner } from "./SiteBannerClient";

/** localStorage key holding the dismissed banner's version. */
const DISMISS_KEY = "grow_banner_dismissed";

const API_BASE = (
  process.env.API_BASE_URL || "https://grow-api.alcance.ng"
).replace(/\/$/, "");

/** The active banner, or null (none set, or grow-be didn't answer). */
async function getBanner(): Promise<Banner | null> {
  try {
    // API key only and a timed cache: this runs for cached (ISR) pages too,
    // so it must not read cookies or request headers.
    const res = await fetch(`${API_BASE}/api/v1/site/status`, {
      headers: apiKeyHeaders(),
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { banner?: Banner | null };
    const b = data?.banner;
    if (!b || typeof b.message !== "string" || !b.message) return null;
    return { ...b, linkUrl: absoluteLink(b.linkUrl) };
  } catch {
    return null;
  }
}

/**
 * Relative links point at the hub: on lms.alcance.ng a path like
 * "/courses/x" would otherwise open a learning-site page that doesn't exist.
 */
function absoluteLink(url: string | null | undefined): string | null {
  if (!url) return null;
  if (/^(https?:|mailto:|tel:)/i.test(url)) return url;
  try {
    return new URL(url, `${HUB_URL}/`).toString();
  } catch {
    return null;
  }
}

/**
 * The announcement banner set in Super admin › Site banner, rendered on the
 * server so it is in the first paint and doesn't push the page down later.
 */
export default async function SiteBanner() {
  const banner = await getBanner();
  if (!banner) return null;
  // Hides the banner before first paint for visitors who dismissed this
  // version (the client component takes over after hydration).
  const hideIfDismissed =
    `try{if(localStorage.getItem(${JSON.stringify(DISMISS_KEY)})===${JSON.stringify(String(banner.version))}){var e=document.getElementById("site-banner");if(e)e.hidden=true}}catch(e){}`.replace(
      /</g,
      "\\u003c",
    );
  return (
    <>
      <SiteBannerClient banner={banner} dismissKey={DISMISS_KEY} />
      <script dangerouslySetInnerHTML={{ __html: hideIfDismissed }} />
    </>
  );
}
