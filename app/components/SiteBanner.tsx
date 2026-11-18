"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";

type Banner = { message: string; linkUrl: string | null; linkLabel: string | null; tone: "info" | "promo" | "warning"; version: string };

const TONE = {
  info: "bg-gray-900 text-white",
  promo: "bg-[#D84315] text-white",
  warning: "bg-amber-100 text-amber-950",
};
const KEY = "grow_banner_dismissed";

/**
 * The announcement banner set in Super admin › Site banner. Hidden inside
 * the admin areas, and once dismissed until the banner changes.
 */
export default function SiteBanner() {
  const pathname = usePathname() ?? "";
  const [banner, setBanner] = useState<Banner | null>(null);
  const [dismissed, setDismissed] = useState<string | null>(null);

  useEffect(() => {
    try {
      setDismissed(localStorage.getItem(KEY));
    } catch {
      /* private mode */
    }
    fetch("/api/site-status")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setBanner(d?.banner ?? null))
      .catch(() => undefined);
  }, []);

  if (!banner || dismissed === banner.version) return null;
  if (/^\/(su-area|admin-area|tutor-area|maintenance)/.test(pathname)) return null;

  return (
    <div className={`relative px-10 py-2.5 text-center text-sm ${TONE[banner.tone] ?? TONE.info}`} role="region" aria-label="Announcement">
      <span>{banner.message}</span>
      {banner.linkUrl && (
        <a href={banner.linkUrl} className="ml-2 font-semibold underline underline-offset-2 hover:no-underline">
          {banner.linkLabel || "Learn more"}
        </a>
      )}
      <button
        type="button"
        aria-label="Dismiss announcement"
        onClick={() => {
          setDismissed(banner.version);
          try {
            localStorage.setItem(KEY, banner.version);
          } catch {
            /* ignore */
          }
        }}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 opacity-80 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-current"
      >
        <X className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}
