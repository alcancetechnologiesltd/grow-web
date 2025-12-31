"use client";

import { useEffect, useState } from "react";
import { getConsentFromCookie, setConsentCookie } from "../lib/consent";

export default function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [consent, setConsent] = useState(getConsentFromCookie());

  useEffect(() => {
    if (consent === "unset") setOpen(true);
  }, [consent]);

  function accept() {
    setConsentCookie("granted");
    setConsent("granted");
    setOpen(false);
  }

  // function reject() {
  //   setConsentCookie("denied");
  //   setConsent("denied");
  //   setOpen(false);
  // }

  if (!open) return null;

  return (
    <div className="fixed inset-x-4 bottom-6 z-50">
      <div className="mx-auto max-w-3xl rounded-lg bg-white shadow-lg p-4 border border-gray-200">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <p className="text-sm text-gray-800">
              We use cookies and analytics to improve the site. By accepting,
              you agree to anonymous analytics (Google Analytics). You can
              change this later in your account settings.
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* <button
              onClick={reject}
              className="px-4 py-2 rounded-md bg-gray-100 text-gray-800 text-sm"
            >
              Reject
            </button> */}
            <button
              onClick={accept}
              className="px-4 py-2 rounded-md bg-[#D84315] text-white text-sm"
            >
              Ok
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
