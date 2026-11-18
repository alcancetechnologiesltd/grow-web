"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, MailX } from "lucide-react";
import {
  emailPreferences,
  resubscribe,
  unsubscribe,
  type SubscriberStatus,
} from "@/lib/marketing-api";
import { trackEvent } from "../analytics/eventTracking";

const REASONS = [
  "Too many emails",
  "Not relevant to me",
  "I never signed up",
  "Other",
];

/**
 * The link at the bottom of every campaign. Asks before unsubscribing (so
 * link scanners in some inboxes can't unsubscribe people by opening it),
 * then offers an optional reason and an undo.
 */
export default function UnsubscribeClient() {
  const token = useSearchParams()?.get("t") ?? "";
  const [email, setEmail] = useState<string | null>(null);
  const [status, setStatus] = useState<SubscriberStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState("");
  const [reasonSent, setReasonSent] = useState(false);
  const [justChanged, setJustChanged] = useState(false);

  useEffect(() => {
    if (!token) {
      setError("This link is missing its code. Please use the link in the email.");
      return;
    }
    emailPreferences(token)
      .then((r) => {
        setEmail(r.email);
        setStatus(r.status);
      })
      .catch((e) => setError((e as Error).message));
  }, [token]);

  const act = async (fn: () => Promise<{ email: string; status: SubscriberStatus }>) => {
    setBusy(true);
    setError(null);
    try {
      const r = await fn();
      setStatus(r.status);
      setJustChanged(true);
      return r;
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const card = "rounded-xl bg-white p-6 shadow-sm sm:p-8";
  const primary =
    "inline-flex items-center justify-center gap-2 rounded-lg bg-[#D84315] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 disabled:opacity-60";
  const secondary =
    "inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-800 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-[#D84315] disabled:opacity-60";

  if (error && !status) {
    return (
      <div className={card} role="alert">
        <h1 className="text-xl font-bold text-gray-900">We couldn't open your email preferences</h1>
        <p className="mt-2 text-gray-600">{error}</p>
        <p className="mt-4 text-sm text-gray-600">
          Signed in? You can also change this in{" "}
          <Link href="/member-area/settings" className="font-medium text-[#D84315] hover:underline">
            your settings
          </Link>
          .
        </p>
      </div>
    );
  }

  if (!status) {
    return (
      <div className={`${card} text-center text-gray-600`}>
        <Loader2 className="mx-auto h-6 w-6 animate-spin" aria-hidden />
        <span className="sr-only">Loading</span>
      </div>
    );
  }

  if (status === "UNSUBSCRIBED") {
    return (
      <div className={card}>
        <MailX className="h-8 w-8 text-gray-500" aria-hidden />
        <h1 className="mt-3 text-xl font-bold text-gray-900">
          {justChanged ? "You're unsubscribed" : "You're not subscribed"}
        </h1>
        <p className="mt-2 text-gray-600">
          <strong className="text-gray-900">{email}</strong> won't get Grow
          news or offers. You'll still get emails about your account and
          purchases, such as sign-in codes and receipts.
        </p>

        {justChanged && !reasonSent && (
          <form
            className="mt-6 border-t border-gray-100 pt-5"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!reason) return;
              await act(() => unsubscribe(token, reason));
              setReasonSent(true);
            }}
          >
            <fieldset>
              <legend className="text-sm font-semibold text-gray-900">
                Mind telling us why? (optional)
              </legend>
              <div className="mt-3 space-y-2">
                {REASONS.map((r) => (
                  <label key={r} className="flex items-center gap-2 text-sm text-gray-700">
                    <input
                      type="radio"
                      name="reason"
                      value={r}
                      checked={reason === r}
                      onChange={() => setReason(r)}
                      className="h-4 w-4 accent-[#D84315]"
                    />
                    {r}
                  </label>
                ))}
              </div>
            </fieldset>
            <button type="submit" disabled={!reason || busy} className={`${secondary} mt-4`}>
              Send
            </button>
          </form>
        )}
        {reasonSent && (
          <p className="mt-6 text-sm text-gray-600">Thank you, that helps.</p>
        )}

        <div className="mt-6 flex flex-wrap gap-3 border-t border-gray-100 pt-5">
          <button
            type="button"
            disabled={busy}
            onClick={() =>
              act(() => resubscribe(token)).then((r) => {
                if (r) trackEvent("email_resubscribe", { method: "unsubscribe_page" });
              })
            }
            className={secondary}
          >
            Changed your mind? Subscribe again
          </button>
          <Link href="/courses" className={secondary}>
            Browse courses
          </Link>
        </div>
        {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
      </div>
    );
  }

  return (
    <div className={card}>
      {justChanged ? (
        <CheckCircle2 className="h-8 w-8 text-green-600" aria-hidden />
      ) : null}
      <h1 className="mt-1 text-xl font-bold text-gray-900">
        {justChanged ? "You're subscribed again" : "Unsubscribe from Grow emails?"}
      </h1>
      <p className="mt-2 text-gray-600">
        {status === "PENDING"
          ? "This address hasn't confirmed its subscription yet, so we aren't sending it news. You can stop it here anyway."
          : "We send course news, learning tips and offers to"}{" "}
        {status !== "PENDING" && <strong className="text-gray-900">{email}</strong>}
        {status !== "PENDING" && "."}
      </p>
      <p className="mt-2 text-sm text-gray-500">
        Emails about your account and purchases (sign-in codes, receipts) are
        not affected.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() =>
            act(() => unsubscribe(token)).then((r) => {
              if (r) trackEvent("email_unsubscribe", { method: "unsubscribe_page" });
            })
          }
          className={primary}
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Unsubscribe
        </button>
        <Link href="/" className={secondary}>
          {justChanged ? "Back to Grow" : "Keep me subscribed"}
        </Link>
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-red-700">{error}</p>}
    </div>
  );
}
