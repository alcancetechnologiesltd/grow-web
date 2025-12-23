"use client";

import { useEffect, useState } from "react";
import {
  getConsentFromCookie,
  setConsentCookie,
  clearConsentCookie,
} from "../../lib/consent";

export default function PrivacyAnalytics() {
  const [analyticsAllowed, setAnalyticsAllowed] = useState(
    getConsentFromCookie() === "granted"
  );

  useEffect(() => {
    // Keep local UI in sync if another tab changes consent
    const onChange = (e: any) =>
      setAnalyticsAllowed(
        e.detail === "granted" || getConsentFromCookie() === "granted"
      );
    window.addEventListener("ga_consent_change", onChange as EventListener);
    return () =>
      window.removeEventListener(
        "ga_consent_change",
        onChange as EventListener
      );
  }, []);

  function toggle(e: React.ChangeEvent<HTMLInputElement>) {
    const allow = e.target.checked;
    setAnalyticsAllowed(allow);
    setConsentCookie(allow ? "granted" : "denied");
  }

  return (
    <div className="flex items-center justify-between">
      <div>
        <h3 className="font-medium text-gray-900">Allow Google Analytics</h3>
        <p className="text-sm text-gray-600">
          Allow anonymous usage analytics to help improve the product.
        </p>
      </div>
      <div className="flex items-center gap-2">
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={analyticsAllowed}
            onChange={toggle}
            className="sr-only peer"
          />
          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#D84315]/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#D84315]"></div>
        </label>
        <button
          type="button"
          onClick={() => {
            clearConsentCookie();
            setAnalyticsAllowed(false);
          }}
          className="px-3 py-2 text-sm rounded-md bg-gray-50 border border-gray-200 text-gray-700"
        >
          Clear
        </button>
      </div>
    </div>
  );
}
