"use client";

import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "../../contexts/AuthContext";

export default function CheckoutStatusPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const status = (
    searchParams.get("status") ||
    searchParams.get("payment_status") ||
    ""
  ).toLowerCase();
  const trxref = searchParams.get("trxref") || null;
  const reference =
    searchParams.get("reference") || searchParams.get("referenceId") || null;
  const message = searchParams.get("message") || null;

  // Try to extract COURSE-<courseId> and USER-<userId> from the callback reference (trxref/reference)
  const extractCourseId = (val: string | null) => {
    if (!val) return null;
    const m = val.match(/COURSE-([A-Za-z0-9-]+)/i);
    return m ? m[1] : null;
  };

  const extractUserId = (val: string | null) => {
    if (!val) return null;
    const m = val.match(/USER-([A-Za-z0-9-]+)/i);
    return m ? m[1] : null;
  };

  const courseIdFromRef = extractCourseId(reference || trxref);
  const userIdFromRef = extractUserId(reference || trxref);
  const learningUrl = courseIdFromRef
    ? `/member-area/users-courses/${courseIdFromRef}/learning`
    : null;

  const auth = useAuth();
  const authUserId =
    auth?.user?.id ||
    auth?.user?.userId ||
    auth?.user?.uuid ||
    auth?.user?.sub ||
    null;
  const userMismatch = !!(
    authUserId &&
    userIdFromRef &&
    authUserId !== userIdFromRef
  );

  // Paystack sends callbacks only on successful payment and includes `trxref`/`reference`.
  // Treat presence of these as success; otherwise fall back to explicit status values.
  const success =
    !!trxref || !!reference || status === "success" || status === "paid";

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md rounded bg-white p-6 shadow">
        <div className="text-center">
          <div
            className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
              success ? "bg-green-50" : "bg-red-50"
            }`}
          >
            <svg
              className={`h-6 w-6 ${
                success ? "text-green-600" : "text-red-600"
              }`}
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden
            >
              {success ? (
                <path
                  d="M5 13l4 4L19 7"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : (
                <path
                  d="M6 18L18 6M6 6l12 12"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </svg>
          </div>

          <h1 className="text-lg font-semibold text-gray-900">
            {success ? "Payment successful" : "Payment failed"}
          </h1>
          {message && <p className="mt-2 text-sm text-gray-600">{message}</p>}

          {reference && (
            <p className="mt-3 text-xs text-gray-500">
              Reference:{" "}
              <code className="rounded bg-gray-100 px-2 py-1 text-xs">
                {reference}
              </code>
            </p>
          )}

          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/courses"
              className="rounded bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
            >
              Browse courses
            </Link>
            {learningUrl && success ? (
              userMismatch ? (
                <div className="flex flex-col items-center gap-3">
                  <p className="text-sm text-yellow-700">
                    Payment appears to be for a different user. Sign in with the
                    account that made the payment to access the course.
                  </p>
                  <div className="flex gap-2">
                    <button
                      onClick={() => auth.openLogin()}
                      className="rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white"
                    >
                      Sign in
                    </button>
                    <button
                      onClick={() => router.push("/member-area")}
                      className="rounded bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200"
                    >
                      Go to dashboard
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  href={learningUrl}
                  className="rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white"
                >
                  Continue learning
                </Link>
              )
            ) : (
              <button
                onClick={() => router.push("/member-area")}
                className="rounded bg-[#D84315] px-4 py-2 text-sm font-medium text-white"
              >
                Go to dashboard
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
