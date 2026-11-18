"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2 } from "lucide-react";
import { confirmSubscription } from "@/lib/marketing-api";
import { trackEvent } from "../../analytics/eventTracking";

/**
 * The link in the confirmation email. Confirms once the visitor presses the
 * button, so inbox link scanners can't confirm on someone's behalf.
 */
export default function ConfirmClient() {
  const token = useSearchParams()?.get("t") ?? "";
  const [state, setState] = useState<"ready" | "busy" | "done" | "error">(
    token ? "ready" : "error",
  );
  const [email, setEmail] = useState("");
  const [error, setError] = useState(
    token ? "" : "This link is missing its code. Please use the link in the email.",
  );
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => button.current?.focus(), []);

  const confirm = async () => {
    setState("busy");
    try {
      const r = await confirmSubscription(token);
      setEmail(r.email);
      setState("done");
      trackEvent("newsletter_confirm");
    } catch (e) {
      setError((e as Error).message);
      setState("error");
    }
  };

  const card = "rounded-xl bg-white p-6 shadow-sm sm:p-8";
  if (state === "done") {
    return (
      <div className={card}>
        <CheckCircle2 className="h-8 w-8 text-green-600" aria-hidden />
        <h1 className="mt-3 text-xl font-bold text-gray-900">You're subscribed</h1>
        <p className="mt-2 text-gray-600">
          We'll send course news, learning tips and offers to{" "}
          <strong className="text-gray-900">{email}</strong>. Every email has
          an unsubscribe link.
        </p>
        <Link
          href="/courses"
          className="mt-6 inline-flex rounded-lg bg-[#D84315] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#BF360C]"
        >
          Browse courses
        </Link>
      </div>
    );
  }
  if (state === "error") {
    return (
      <div className={card} role="alert">
        <h1 className="text-xl font-bold text-gray-900">We couldn't confirm this link</h1>
        <p className="mt-2 text-gray-600">{error}</p>
        <p className="mt-4 text-sm text-gray-600">
          You can sign up again from the bottom of any page on Grow.
        </p>
      </div>
    );
  }
  return (
    <div className={card}>
      <h1 className="text-xl font-bold text-gray-900">Confirm your subscription</h1>
      <p className="mt-2 text-gray-600">
        Get course news, learning tips and offers from Grow with AlcanceNG.
        You can unsubscribe from any email.
      </p>
      <button
        ref={button}
        type="button"
        onClick={confirm}
        disabled={state === "busy"}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#D84315] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-[#D84315] focus:ring-offset-2 disabled:opacity-60"
      >
        {state === "busy" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        Yes, subscribe me
      </button>
    </div>
  );
}
