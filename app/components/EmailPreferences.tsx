"use client";

import { useEffect, useState } from "react";
import { BellRing, Loader2, Mail } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import {
  myEmailPreference,
  setMyEmailPreference,
  type MyEmailPreference,
} from "@/lib/marketing-api";
import { trackEvent } from "../analytics/eventTracking";

type Key = "marketing" | "courseReminders";

/**
 * The signed-in person's email choices: marketing (course news and offers)
 * and course reminders (nudges about courses they are enrolled in). Account
 * emails (codes, receipts) are always sent.
 */
export default function EmailPreferences() {
  const auth = useAuth();
  const [pref, setPref] = useState<MyEmailPreference | null>(null);
  const [saving, setSaving] = useState<Key | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    if (!auth?.authReady || !auth.token) return;
    myEmailPreference(auth.token)
      .then(setPref)
      .catch((e) => setError((e as Error).message));
  }, [auth?.authReady, auth?.token]);

  const toggle = async (key: Key, on: boolean) => {
    const before = pref;
    // Show the change straight away; put it back if saving fails.
    setPref((p) => (p ? { ...p, [key]: on } : p));
    setSaving(key);
    setError(null);
    setSaved(null);
    try {
      const next = await setMyEmailPreference({ [key]: on }, auth?.token);
      setPref(next);
      if (key === "marketing") {
        setSaved(on ? "You're subscribed to course news." : "You're unsubscribed from course news.");
        trackEvent(on ? "email_opt_in" : "email_unsubscribe", { method: "settings" });
      } else {
        setSaved(on ? "Course reminders are on." : "Course reminders are off.");
        trackEvent(on ? "reminders_on" : "reminders_off", { method: "settings" });
      }
    } catch (e) {
      setPref(before);
      setError((e as Error).message);
    } finally {
      setSaving(null);
    }
  };

  const rows: { key: Key; icon: typeof Mail; title: string; text: React.ReactNode }[] = [
    {
      key: "marketing",
      icon: Mail,
      title: "Course news and offers",
      text: (
        <>
          New courses, learning tips and occasional offers
          {pref?.email ? (
            <>
              {" "}
              to <span className="font-medium text-gray-800">{pref.email}</span>
            </>
          ) : null}
          .
        </>
      ),
    },
    {
      key: "courseReminders",
      icon: BellRing,
      title: "Course reminders",
      text: "A nudge when you haven't been back to a course you're taking for a few days.",
    },
  ];

  return (
    <div className="rounded-lg bg-white shadow-sm">
      <div className="border-b border-gray-200 p-6">
        <h2 className="text-xl font-bold text-gray-900">Email</h2>
        <p className="mt-1 text-sm text-gray-600">
          Emails about your account and purchases (sign-in codes, receipts) are always sent.
        </p>
      </div>
      {rows.map(({ key, icon: Icon, title, text }) => (
        <div
          key={key}
          className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-6 last:border-b-0"
        >
          <div className="flex items-start gap-3">
            <Icon className="mt-0.5 h-5 w-5 text-[#D84315]" aria-hidden />
            <div>
              <h3 id={`${key}-pref-title`} className="font-medium text-gray-900">
                {title}
              </h3>
              <p id={`${key}-pref-text`} className="max-w-md text-sm text-gray-600">
                {text}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {saving === key && <Loader2 className="h-4 w-4 animate-spin text-gray-500" aria-hidden />}
            <label className="relative inline-flex cursor-pointer items-center">
              <input
                type="checkbox"
                role="switch"
                aria-labelledby={`${key}-pref-title`}
                aria-describedby={`${key}-pref-text`}
                checked={!!pref?.[key]}
                disabled={!pref || !!saving}
                onChange={(e) => toggle(key, e.target.checked)}
                className="peer sr-only"
              />
              <div className="h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-all after:content-[''] peer-checked:bg-[#D84315] peer-checked:after:translate-x-full peer-focus-visible:ring-4 peer-focus-visible:ring-[#D84315]/25 peer-disabled:opacity-60"></div>
            </label>
          </div>
        </div>
      ))}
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
