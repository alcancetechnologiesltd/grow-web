"use client";

import { useEffect, useState } from "react";
import { Loader2, Mail } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import {
  myEmailPreference,
  setMyEmailPreference,
  type MyEmailPreference,
} from "@/lib/marketing-api";
import { trackEvent } from "../analytics/eventTracking";

/**
 * The signed-in person's choice about marketing email (course news and
 * offers). Account emails (codes, receipts) are always sent.
 */
export default function EmailPreferences() {
  const auth = useAuth();
  const [pref, setPref] = useState<MyEmailPreference | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    if (!auth?.authReady || !auth.token) return;
    myEmailPreference(auth.token)
      .then(setPref)
      .catch((e) => setError((e as Error).message));
  }, [auth?.authReady, auth?.token]);

  const toggle = async (on: boolean) => {
    const before = pref;
    // Show the change straight away; put it back if saving fails.
    setPref((p) => (p ? { ...p, marketing: on } : p));
    setSaving(true);
    setError(null);
    setSaved(null);
    try {
      const next = await setMyEmailPreference(on, auth?.token);
      setPref(next);
      setSaved(on ? "You're subscribed." : "You're unsubscribed.");
      trackEvent(on ? "email_opt_in" : "email_unsubscribe", { method: "settings" });
    } catch (e) {
      setPref(before);
      setError((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-lg bg-white shadow-sm">
      <div className="border-b border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900">Email</h2>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex items-start gap-3">
          <Mail className="mt-0.5 h-5 w-5 text-[#D84315]" aria-hidden />
          <div>
            <h3 id="news-pref-title" className="font-medium text-gray-900">
              Course news and offers
            </h3>
            <p id="news-pref-text" className="max-w-md text-sm text-gray-600">
              New courses, learning tips and occasional offers
              {pref?.email ? (
                <>
                  {" "}
                  to <span className="font-medium text-gray-800">{pref.email}</span>
                </>
              ) : null}
              . Emails about your account and purchases are always sent.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {saving && <Loader2 className="h-4 w-4 animate-spin text-gray-500" aria-hidden />}
          <label className="relative inline-flex cursor-pointer items-center">
            <input
              type="checkbox"
              role="switch"
              aria-labelledby="news-pref-title"
              aria-describedby="news-pref-text"
              checked={!!pref?.marketing}
              disabled={!pref}
              onChange={(e) => toggle(e.target.checked)}
              className="peer sr-only"
            />
            <div className="h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-[#D84315] peer-checked:after:translate-x-full peer-focus-visible:ring-4 peer-focus-visible:ring-[#D84315]/25 peer-disabled:opacity-60"></div>
          </label>
        </div>
      </div>
      {(saved || error) && (
        <p
          role={error ? "alert" : "status"}
          className={`px-6 pb-5 text-sm ${error ? "text-red-700" : "text-green-700"}`}
        >
          {error || saved}
        </p>
      )}
    </div>
  );
}
