"use client";

import Link from "next/link";
import { HUB_URL } from "@/lib/lms";
import { useSyncExternalStore } from "react";
import {
  getConsentFromCookie,
  setConsentCookie,
  type Consent,
} from "../lib/consent";

function subscribe(callback: () => void) {
  window.addEventListener("ga_consent_change", callback);
  return () => window.removeEventListener("ga_consent_change", callback);
}

function getSnapshot(): Consent {
  return getConsentFromCookie();
}

function getServerSnapshot(): Consent {
  return "unset";
}

export default function CookieConsent() {
  const consent = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  if (consent !== "unset") return null;

  // Pages with a fixed bottom bar (the course page's Buy bar on phones) set
  // --bottom-bar-h on <html>; the banner sits above it. Elsewhere it is 0.
  return (
    <div className="fixed inset-x-4 bottom-[calc(1.5rem+var(--bottom-bar-h,0px))] z-50 print:hidden">
      <div className="mx-auto max-w-3xl rounded-lg bg-white p-4 shadow-lg border border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <p className="text-sm text-gray-800">
              We use essential cookies to keep you signed in and, with your
              permission, Google Analytics to understand how Grow is used. You
              can change your choice later in your account settings. Read our{" "}
              <Link
                href={`${HUB_URL}/privacy`}
                className="font-medium text-[#D84315] hover:underline"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setConsentCookie("denied")}
              className="rounded-md bg-gray-100 px-4 py-2 text-sm text-gray-800 hover:bg-gray-200"
            >
              Reject
            </button>
            <button
              type="button"
              onClick={() => setConsentCookie("granted")}
              className="rounded-md bg-[#D84315] px-4 py-2 text-sm text-white hover:bg-[#BF360C]"
            >
              Accept analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
