"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { Loader2, MailCheck } from "lucide-react";
import { subscribe } from "@/lib/marketing-api";
import { trackEvent } from "../analytics/eventTracking";

/**
 * "Get course news" sign-up for visitors (shown in the footer). Nothing is
 * sent until they click the link in the confirmation email (double opt-in).
 */
export default function NewsletterSignup({ source = "footer" }: { source?: string }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("Enter a valid email address.");
      return;
    }
    setState("busy");
    try {
      await subscribe(value, source);
      setState("sent");
      trackEvent("newsletter_signup", { method: source });
    } catch (err) {
      setError((err as Error).message);
      setState("idle");
    }
  };

  return (
    <section
      aria-labelledby={`${id}-title`}
      className="mt-12 flex flex-col gap-5 rounded-xl border border-gray-800 bg-gray-800/40 p-6 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="max-w-md">
        <h2 id={`${id}-title`} className="text-base font-bold text-white">
          Get course news and learning tips
        </h2>
        <p className="mt-1 text-sm">
          New courses, practical tips and the occasional offer. No spam;
          unsubscribe any time. See our{" "}
          <Link href="/privacy" className="underline hover:text-white">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
      {state === "sent" ? (
        <p role="status" className="flex items-start gap-2 text-sm text-white lg:max-w-sm">
          <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#FF8A65]" aria-hidden />
          Almost done: check your inbox and click the link to confirm your
          subscription.
        </p>
      ) : (
        <form onSubmit={submit} noValidate className="w-full lg:max-w-md">
          <div className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor={`${id}-email`} className="sr-only">
              Email address
            </label>
            <input
              id={`${id}-email`}
              type="email"
              autoComplete="email"
              inputMode="email"
              required
              maxLength={254}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              aria-invalid={!!error}
              aria-describedby={error ? `${id}-error` : undefined}
              className="min-w-0 flex-1 rounded-lg border border-gray-700 bg-gray-900 px-3 py-2.5 text-sm text-white placeholder:text-gray-500 focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]"
            />
            <button
              type="submit"
              disabled={state === "busy"}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#D84315] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#BF360C] focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-60"
            >
              {state === "busy" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
              Subscribe
            </button>
          </div>
          {error && (
            <p id={`${id}-error`} role="alert" className="mt-2 text-sm text-[#FF8A65]">
              {error}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
