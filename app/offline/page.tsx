import type { Metadata } from "next";
import { WifiOff } from "lucide-react";
import RetryButton from "./RetryButton";

export const metadata: Metadata = {
  title: "You're offline",
  robots: { index: false, follow: false },
};

/**
 * Shown by the service worker (next.config.ts, fallbacks.document) when a
 * page can't be loaded and isn't cached. Precached at build time, so keep it
 * static and use only precached files (not next/image).
 */
export default function OfflinePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
      {/* Remember the page the visitor wanted, before the router changes the URL to /offline. */}
      <script
        dangerouslySetInnerHTML={{
          __html:
            'try{if(location.pathname!=="/offline")sessionStorage.setItem("grow_offline_from",location.href)}catch(e){}',
        }}
      />
      <div className="max-w-md rounded-xl bg-white p-8 text-center shadow-sm">
        <div className="flex items-center justify-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/icons/alcance-in-192x192.png"
            alt=""
            width={40}
            height={40}
            className="h-10 w-10"
          />
          <span className="text-xl font-bold text-[#D84315]">Grow</span>
        </div>
        <WifiOff
          className="mx-auto mt-8 h-10 w-10 text-[#D84315]"
          aria-hidden
        />
        <h1 className="mt-4 text-2xl font-bold text-gray-900">
          You&apos;re offline
        </h1>
        <p className="mt-3 text-gray-600">
          This page needs an internet connection. Check your connection and try
          again. Your courses and progress are safe.
        </p>
        <RetryButton />
      </div>
    </main>
  );
}
