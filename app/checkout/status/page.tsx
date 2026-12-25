"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { learningUrl, verifyPayment } from "../../../lib/purchases-api";
import { trackPurchase } from "../../analytics/eventTracking";

type State =
  | { kind: "checking" }
  | { kind: "success"; courseId: string; courseTitle: string }
  | { kind: "pending" }
  | { kind: "failed"; message: string };

/**
 * Paystack sends the buyer back here (?reference=...). The payment is
 * confirmed with the server (never trusted from the URL), which unlocks the
 * course for good.
 */
export default function CheckoutStatusPage() {
  // useSearchParams needs a Suspense boundary.
  return (
    <Suspense>
      <CheckoutStatus />
    </Suspense>
  );
}

function CheckoutStatus() {
  const searchParams = useSearchParams();
  const auth = useAuth();
  const reference =
    searchParams.get("reference") || searchParams.get("trxref") || "";
  const [courseId, setCourseId] = useState<string | null>(null);
  const [state, setState] = useState<State>({ kind: "checking" });
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    if (!reference) {
      setState({ kind: "failed", message: "No payment reference was found." });
      return;
    }
    if (!auth?.token) return; // wait for the session to load
    ran.current = true;

    (async () => {
      try {
        const res = await verifyPayment(reference, auth.token);
        setCourseId(res.courseId);
        if (res.status === "confirmed" || res.status === "already_confirmed") {
          // Analytics: once per payment in this browser (GA4 also keeps one
          // purchase per transaction id, and grow-be reports it server-side).
          try {
            const key = `ga_purchase_${reference}`;
            if (!localStorage.getItem(key)) {
              trackPurchase(
                { id: res.courseId, title: res.courseTitle, price: res.usd ?? null },
                reference,
              );
              localStorage.setItem(key, "1");
            }
          } catch {
            // storage blocked: GA4 de-duplicates by transaction id anyway
          }
          setState({
            kind: "success",
            courseId: res.courseId,
            courseTitle: res.courseTitle,
          });
        } else if (res.status === "pending" || res.status === "ongoing") {
          setState({ kind: "pending" });
        } else {
          setState({
            kind: "failed",
            message: "The payment was not completed, so you were not charged.",
          });
        }
      } catch (err) {
        setState({ kind: "failed", message: (err as Error).message });
      }
    })();
  }, [reference, auth?.token]);

  return (
    <div className="flex min-h-screen flex-col bg-gray-50">
    <Header />
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-md rounded-lg bg-white p-6 text-center shadow">
        {state.kind === "checking" && (
          <>
            <Loader2
              className="mx-auto h-10 w-10 animate-spin text-[#D84315]"
              aria-hidden
            />
            <h1 className="mt-4 text-lg font-semibold text-gray-900">
              Confirming your payment…
            </h1>
            {auth.authReady && !auth.token && (
              <p className="mt-2 text-sm text-gray-600">
                Sign in with the account you paid with to finish.{" "}
                <button
                  onClick={() => auth?.openLogin?.()}
                  className="underline"
                >
                  Sign in
                </button>
              </p>
            )}
          </>
        )}

        {state.kind === "success" && (
          <>
            <CheckCircle2
              className="mx-auto h-12 w-12 text-green-600"
              aria-hidden
            />
            <h1 className="mt-4 text-lg font-semibold text-gray-900">
              {state.courseTitle} is yours
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              It stays open to you for good; nothing renews. We&apos;ve
              emailed your receipt.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/member-area/billing"
                className="rounded bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
              >
                Purchases
              </Link>
              <a
                href={learningUrl(state.courseId)}
                className="rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white"
              >
                Start learning
              </a>
            </div>
          </>
        )}

        {state.kind === "pending" && (
          <>
            <Loader2 className="mx-auto h-10 w-10 text-amber-500" aria-hidden />
            <h1 className="mt-4 text-lg font-semibold text-gray-900">
              Payment is still processing
            </h1>
            <p className="mt-2 text-sm text-gray-600">
              Your bank hasn&apos;t confirmed it yet. The course opens as soon
              as it does, and we&apos;ll email you; check your purchases in a
              few minutes.
            </p>
            <Link
              href="/member-area/billing"
              className="mt-6 inline-block rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white"
            >
              Go to purchases
            </Link>
          </>
        )}

        {state.kind === "failed" && (
          <>
            <XCircle className="mx-auto h-12 w-12 text-red-600" aria-hidden />
            <h1 className="mt-4 text-lg font-semibold text-gray-900">
              Payment not confirmed
            </h1>
            <p className="mt-2 text-sm text-gray-600">{state.message}</p>
            <Link
              href={
                courseId ? `/courses/checkout?courseId=${courseId}` : "/courses"
              }
              className="mt-6 inline-block rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white"
            >
              Try again
            </Link>
          </>
        )}

        {reference && (
          <p className="mt-6 text-xs text-gray-500">Reference: {reference}</p>
        )}
      </div>
    </div>
    <Footer />
    </div>
  );
}
