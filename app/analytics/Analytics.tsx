"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { getConsentFromCookie } from "../lib/consent";

export default function Analytics() {
  const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
  const [consent, setConsent] = useState(getConsentFromCookie());
  const [injected, setInjected] = useState(false);

  useEffect(() => {
    const handler = (e: any) => setConsent(e.detail || getConsentFromCookie());
    window.addEventListener("ga_consent_change", handler as EventListener);
    return () =>
      window.removeEventListener("ga_consent_change", handler as EventListener);
  }, []);

  useEffect(() => {
    // If consent granted and we haven't injected the scripts yet, mark that we should render them
    if (consent === "granted" && GA_ID && !injected) {
      setInjected(true);
    }
  }, [consent, GA_ID, injected]);

  if (!GA_ID || consent !== "granted") return null;

  return (
    <>
      {/* Load the gtag script and initialize */}
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="gtag-init" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}', {
            page_path: window.location.pathname,
            send_page_view: true
          });
        `}
      </Script>
    </>
  );
}
