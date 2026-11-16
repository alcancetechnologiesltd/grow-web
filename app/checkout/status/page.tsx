"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import {
  enrolInCourse,
  formatDate,
  learningUrl,
  verifyPayment,
} from "../../../lib/membership-api";

type State =
  | { kind: "checking" }
  | { kind: "success"; accessUntil?: string }
  | { kind: "pending" }
  | { kind: "failed"; message: string };

/**
 * Paystack sends the member back here (?reference=...&courseId=...). The
 * payment is confirmed with the server (never trusted from the URL), then the
 * course they came from is added to their courses.
 */
export default function CheckoutStatusPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const auth = useAuth();
  const reference =
    searchParams.get("reference") || searchParams.get("trxref") || "";
  const courseId = searchParams.get("courseId");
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
        const m = res.membership?.membership;
        if (m?.active) {
          if (courseId) {
            await enrolInCourse(courseId, auth.token).catch(() => undefined);
          }
          setState({ kind: "success", accessUntil: m.accessUntil });
        } else if (res.status === "pending" || res.status === "ongoing") {
          setState({ kind: "pending" });
        } else {
          setState({
            kind: "failed",
            message:
              "The payment was not completed. You have not been charged for access.",
          });
        }
      } catch (err) {
        setState({ kind: "failed", message: (err as Error).message });
      }
    })();
  }, [reference, courseId, auth?.token]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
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
            {!auth?.token && (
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
              You have full access
            </h1>
            {state.accessUntil && (
              <p className="mt-2 text-sm text-gray-600">
                Every course is open to you until{" "}
                {formatDate(state.accessUntil)}. We&apos;ve emailed your
                receipt.
              </p>
            )}
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/member-area/billing"
                className="rounded bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
              >
                Billing
              </Link>
              <button
                onClick={() =>
                  router.push(courseId ? learningUrl(courseId) : "/courses")
                }
                className="rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white"
              >
                {courseId ? "Start learning" : "Browse courses"}
              </button>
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
              Your bank hasn&apos;t confirmed it yet. Access opens as soon as it
              does; check your billing page in a few minutes.
            </p>
            <Link
              href="/member-area/billing"
              className="mt-6 inline-block rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white"
            >
              Go to billing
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
                courseId
                  ? `/courses/checkout?courseId=${courseId}`
                  : "/courses/checkout"
              }
              className="mt-6 inline-block rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white"
            >
              Try again
            </Link>
          </>
        )}

        {reference && (
          <p className="mt-6 text-xs text-gray-400">Reference: {reference}</p>
        )}
      </div>
    </div>
  );
}
