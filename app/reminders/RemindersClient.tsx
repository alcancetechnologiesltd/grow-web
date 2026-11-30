"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BellOff, BellRing, Loader2 } from "lucide-react";
import { reminderStatus, setReminders } from "@/lib/marketing-api";
import { trackEvent } from "../analytics/eventTracking";

/**
 * The "Stop course reminders" link at the bottom of every reminder. Asks
 * before changing anything (so inbox link scanners can't turn reminders off
 * by opening it) and offers an undo. Marketing email is not affected.
 */
export default function RemindersClient() {
  const token = useSearchParams()?.get("t") ?? "";
  const [email, setEmail] = useState<string | null>(null);
  const [on, setOn] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [justChanged, setJustChanged] = useState(false);

  useEffect(() => {
    if (!token) {
      setError("This link is missing its code. Please use the link in the email.");
      return;
    }
    reminderStatus(token)
      .then((r) => {
        setEmail(r.email);
        setOn(r.reminders);
      })
      .catch((e) => setError((e as Error).message));
  }, [token]);

  const change = async (next: boolean) => {
    setBusy(true);
    setError(null);
    try {
      const r = await setReminders(token, next);
      setOn(r.reminders);
      setJustChanged(true);
      trackEvent(next ? "reminders_on" : "reminders_off", { method: "reminder_email" });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const card = "rounded-xl bg-white p-6 shadow-sm sm:p-8";
  const primary =
    "inline-flex items-center justify-center gap-2 rounded-lg bg-[#BF360C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#A62F0A] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 disabled:opacity-60";
  const secondary =
    "inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#D84315] disabled:opacity-60";

  if (error && on === null) {
    return (
      <div className={card} role="alert">
        <h1 className="text-xl font-bold text-gray-900">We couldn&apos;t open your reminder settings</h1>
        <p className="mt-2 text-gray-600">{error}</p>
        <p className="mt-4 text-sm text-gray-600">
          Signed in? You can also change this in{" "}
          <Link href="/member-area/settings" className="font-medium text-[#BF360C] hover:underline">
            your settings
          </Link>
          .
        </p>
      </div>
    );
  }

  if (on === null) {
    return (
      <div className={`${card} text-center text-gray-600`}>
        <Loader2 className="mx-auto h-6 w-6 animate-spin" aria-hidden />
        <span className="sr-only">Loading</span>
      </div>
    );
  }

  return (
    <div className={card}>
      {on ? (
        <BellRing className="h-8 w-8 text-[#BF360C]" aria-hidden />
      ) : (
        <BellOff className="h-8 w-8 text-gray-500" aria-hidden />
      )}
      <h1 className="mt-3 text-xl font-bold text-gray-900">
        {on
          ? justChanged
            ? "Course reminders are back on"
            : "Stop course reminders?"
          : justChanged
            ? "Course reminders are off"
            : "Course reminders are already off"}
      </h1>
      <p className="mt-2 text-gray-600">
        {on ? (
          <>
            We send <strong className="text-gray-900">{email}</strong> a short
            reminder when you haven&apos;t been back to a course you&apos;re
            taking for a few days.
          </>
        ) : (
          <>
            <strong className="text-gray-900">{email}</strong> won&apos;t get
            reminders about courses you haven&apos;t opened in a while. Your
            courses and progress are not affected.
          </>
        )}
      </p>
      <p className="mt-2 text-sm text-gray-600">
        This only covers course reminders. Course news and offers, and emails
        about your account and purchases, are separate.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        {on ? (
          <>
            <button type="button" disabled={busy} onClick={() => change(false)} className={primary}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              Stop course reminders
            </button>
            <Link href="/member-area" className={secondary}>
              {justChanged ? "Go to my courses" : "Keep them on"}
            </Link>
          </>
        ) : (
          <>
            <button type="button" disabled={busy} onClick={() => change(true)} className={secondary}>
              {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              Turn reminders back on
            </button>
            <Link href="/member-area" className={secondary}>
              Go to my courses
            </Link>
          </>
        )}
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    </div>
  );
}
