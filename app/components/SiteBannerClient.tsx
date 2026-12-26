"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

export type Banner = {
  message: string;
  linkUrl: string | null;
  linkLabel: string | null;
  tone: "info" | "promo" | "warning";
  version: string;
};

const TONE = {
  info: "bg-gray-900 text-white",
  promo: "bg-[#D84315] text-white",
  warning: "bg-amber-100 text-amber-950",
};

/**
 * Shows the server-rendered banner. Hidden inside the admin areas, and once
 * dismissed until the banner changes (an inline script in SiteBanner hides
 * it before first paint for visitors who dismissed it).
 */
export default function SiteBannerClient({
  banner,
  dismissKey,
}: {
  banner: Banner;
  dismissKey: string;
}) {
  const pathname = usePathname() ?? "";
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    try {
      setDismissed(localStorage.getItem(dismissKey) === String(banner.version));
    } catch {
      /* private mode */
    }
  }, [dismissKey, banner.version]);

  if (dismissed) return null;
  if (/^\/(su-area|admin-area|tutor-area|maintenance)/.test(pathname))
    return null;

  return (
    <div
      id="site-banner"
      // The inline script may have set `hidden` before hydration.
      suppressHydrationWarning
      className={`relative px-10 py-2.5 [--focus-ring-color:currentColor] text-center text-sm ${TONE[banner.tone] ?? TONE.info}`}
      role="region"
      aria-label="Announcement"
    >
      <span>{banner.message}</span>
      {banner.linkUrl && (
        <a
          href={banner.linkUrl}
          className="ml-2 font-semibold underline underline-offset-2 hover:no-underline"
        >
          {banner.linkLabel || "Learn more"}
        </a>
      )}
      <button
        type="button"
        aria-label="Dismiss announcement"
        onClick={() => {
          setDismissed(true);
          try {
            localStorage.setItem(dismissKey, String(banner.version));
          } catch {
            /* ignore */
          }
        }}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 opacity-80 hover:opacity-100"
      >
        <X className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}
