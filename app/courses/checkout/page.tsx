"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "../../contexts/AuthContext";
import { clearEnrollmentIntent } from "../../../lib/enrollment-intent";
import {
  fetchCourseById,
  fetchCourseBySlug,
  formatCoursePrice,
  getOriginalPrice,
  Course,
} from "../../../lib/courses-api";

function formatCurrency(value?: string | number | null) {
  const v =
    typeof value === "string" ? parseFloat(value || "0") : Number(value || 0);
  if (Number.isNaN(v)) return "₦0.00";
  return v.toLocaleString(undefined, {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  });
}

export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const courseId = searchParams.get("courseId");
  const slug = searchParams.get("slug");
  const title = searchParams.get("title");
  const price = searchParams.get("price");
  const tutorName = searchParams.get("tutorName");
  const initialEmail = searchParams.get("email") || "";

  // Reusable loader so we can retry and call on demand
  const loadCourse = useCallback(async () => {
    const id = courseId;
    const s = slug;
    console.debug("Checkout params:", { courseId: id, slug: s });

    // don't attempt if neither id nor slug available yet
    if (!id && !s) return;

    let mounted = true;
    setLoadingCourse(true);
    setCourseError(null);

    try {
      if (id) {
        const c = await fetchCourseById(id);
        if (!mounted) return;
        setCourse(c);
        if (c?.isEnrolled) setAlreadyEnrolled(true);
        return;
      }

      if (s) {
        const c = await fetchCourseBySlug(s);
        if (!mounted) return;
        setCourse(c);
        if (c?.isEnrolled) setAlreadyEnrolled(true);
        return;
      }
    } catch (err: any) {
      if (!mounted) return;
      setCourseError(err?.message || "Failed to load course");
    } finally {
      if (!mounted) return;
      setLoadingCourse(false);
    }

    return () => {
      mounted = false;
    };
  }, [courseId, slug]);

  // Clear enrollment intent and kick off course load when params change
  useEffect(() => {
    clearEnrollmentIntent();
    loadCourse();
  }, [loadCourse]);

  // Form state
  const auth = useAuth();
  const [email, setEmail] = useState(initialEmail || auth?.user?.email || "");
  const [coupon, setCoupon] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [course, setCourse] = useState<Course | null>(null);
  const [loadingCourse, setLoadingCourse] = useState(false);
  const [courseError, setCourseError] = useState<string | null>(null);
  const [alreadyEnrolled, setAlreadyEnrolled] = useState(false);

  const [processing, setProcessing] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");

  const validate = () => {
    const e: Record<string, string> = {};
    if (!email.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
      e.email = "Please enter a valid email address.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const isBusy = loadingCourse || processing; // used to disable inputs while loading or processing

  const handlePayment = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!validate()) return;

    // Ensure user is authenticated
    if (!auth?.token) {
      // open login/signup flow while preserving intent
      // store enrollment intent to redirect back after auth
      // existing enrollment intent handling should already cover this, so show login modal
      auth?.openLogin?.();
      return;
    }

    setProcessing(true);
    setStatus("idle");

    try {
      const envCallback = process.env.NEXT_PUBLIC_CALLBACK_URL;
      const appUrl =
        process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL;
      const callbackUrl = envCallback
        ? envCallback
        : appUrl
        ? `${appUrl.replace(/\/$/, "")}/checkout/status`
        : `https://grow.alcance.ng/checkout/status`;
      console.debug("Using callbackUrl for enrolment:", callbackUrl);

      const resp = await fetch(`/api/enrolments/enrol`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({
          courseId: course?.id || courseId,
          email,
          callbackUrl,
        }),
      });

      if (resp.status === 409) {
        // User is already enrolled — backend returns 409 with a message
        const conflictBody = await resp.json().catch(() => ({}));
        setAlreadyEnrolled(true);
        setCourse((prev) => (prev ? { ...prev, isEnrolled: true } : prev));
        setProcessing(false);
        setCourseError(
          conflictBody?.message || "You are already enrolled in this course."
        );
        return;
      }

      if (!resp.ok) {
        const body = await resp.json().catch(() => ({}));
        throw new Error(
          body?.error || body?.message || "Enrollment request failed"
        );
      }

      const body = await resp.json();
      const authorizationUrl =
        body?.data?.authorization_url || body?.authorization_url;

      if (!authorizationUrl) {
        throw new Error("Missing authorization URL in response");
      }

      // Redirect to the authorization URL so the user completes payment.
      window.location.href = authorizationUrl;
    } catch (err: any) {
      console.error("Enrollment flow failed", err);
      setStatus("error");
      setProcessing(false);
      // surface a friendly message
      setCourseError(err?.message || "Failed to initiate payment");
    }
  };

  const handleGoToCourse = () => {
    if (slug) router.push(`/courses/${slug}`);
    else router.push(`/courses`);
  };

  const displayedPrice = course
    ? formatCoursePrice(course)
    : formatCurrency(price || "0");
  const originalPrice = course ? getOriginalPrice(course) : null;
  const displayedTitle = course
    ? course.title
    : title || slug || "Selected course";
  const displayedTutor = course ? course.tutorName : tutorName;

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-5xl">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <header className="lg:col-span-3">
            <h1 className="text-2xl font-bold text-gray-900">Checkout</h1>
            <p className="mt-1 text-sm text-gray-600">
              Complete your purchase to start learning.
            </p>
          </header>

          {/* Billing Form */}
          <form
            onSubmit={handlePayment}
            className="lg:col-span-2 rounded bg-white p-6 shadow"
            noValidate
          >
            <h2 className="text-lg font-medium text-gray-900">
              Billing Information
            </h2>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                type="email"
                className="mt-1 w-full rounded border-gray-200 text-black bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#D84315] disabled:opacity-60"
                value={email}
                onChange={(ev) => setEmail(ev.target.value)}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                disabled={isBusy || !!auth?.user?.email}
                readOnly={!!auth?.user?.email}
              />
              {errors.email && (
                <p id="email-error" className="mt-1 text-sm text-red-600">
                  {errors.email}
                </p>
              )}
              {auth?.user?.email && (
                <p className="mt-1 text-sm text-gray-500">
                  Signed in as {auth.user.email}
                </p>
              )}
            </div>
            {/* Coupon field removed for now.
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700">
                Coupon code (optional)
              </label>
              <div className="mt-1 flex gap-2">
                <input
                  className="flex-1 rounded border-gray-200 bg-white px-3 py-2 shadow-sm focus:outline-none focus:ring-2 focus:ring-[#D84315] disabled:opacity-60"
                  value={coupon}
                  onChange={(ev) => setCoupon(ev.target.value)}
                  disabled={isBusy}
                />
                <button
                  type="button"
                  onClick={() => alert("Coupons are not yet supported.")}
                  className="ml-2 rounded bg-gray-100 px-3 py-2 text-sm text-gray-700 hover:bg-gray-200"
                >
                  Apply
                </button>
              </div>
            </div>
            */}

            <div className="mt-6 flex items-center gap-3">
              <button
                type="submit"
                disabled={isBusy || alreadyEnrolled}
                className="inline-flex items-center gap-2 rounded bg-[#D84315] px-4 py-2 text-white disabled:opacity-60"
              >
                {loadingCourse && (
                  <span
                    className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"
                    aria-hidden
                  />
                )}
                {processing ? "Processing…" : `Pay ${displayedPrice}`}
              </button>
              <Link
                href={slug ? `/courses/${slug}` : "/courses"}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Back to course
              </Link>
            </div>
            {status === "success" && (
              <div className="mt-4 rounded border border-green-100 bg-green-50 p-4 text-sm text-green-800">
                Payment successful — you are now enrolled.{" "}
                <button onClick={handleGoToCourse} className="ml-2 underline">
                  Go to course
                </button>
              </div>
            )}
            {alreadyEnrolled && (
              <div className="mt-4 rounded border border-green-100 bg-green-50 p-4 text-sm text-green-800">
                You are already enrolled in this course.{" "}
                <button
                  onClick={() =>
                    router.push(
                      `/member-area/users-courses/${
                        course?.id || courseId
                      }/learning`
                    )
                  }
                  className="ml-2 underline"
                >
                  Continue learning
                </button>
              </div>
            )}
            {status === "error" && (
              <div className="mt-4 rounded border border-red-100 bg-red-50 p-4 text-sm text-red-800">
                Payment failed. Please try again.
              </div>
            )}
          </form>

          {/* Order Summary */}
          <aside className="rounded bg-white p-6 shadow">
            <h2 className="text-lg font-medium text-gray-900">Order summary</h2>

            {loadingCourse ? (
              <div className="mt-4" role="status" aria-busy={true}>
                <div className="h-4 w-48 animate-pulse rounded bg-gray-200" />
                <div className="mt-2 h-3 w-32 animate-pulse rounded bg-gray-200" />
                <div className="mt-4 h-6 w-28 animate-pulse rounded bg-gray-200" />
              </div>
            ) : courseError ? (
              <div className="mt-4 rounded border border-red-100 bg-red-50 p-3 text-sm text-red-800">
                <div className="flex items-center justify-between">
                  <span>{courseError}</span>
                  <button
                    onClick={() => loadCourse()}
                    className="ml-2 rounded bg-white px-2 py-1 text-xs text-gray-700 hover:bg-gray-50"
                  >
                    Retry
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mt-4">
                  <p className="text-sm text-gray-600">{displayedTitle}</p>
                  {displayedTutor && (
                    <p className="mt-1 text-sm text-gray-500">
                      By {displayedTutor}
                    </p>
                  )}
                </div>

                <div className="mt-6 border-t pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-700">Subtotal</span>
                    <span className="font-medium text-gray-900">
                      {displayedPrice}
                    </span>
                  </div>
                  {originalPrice && (
                    <div className="mt-2 flex items-center justify-between text-sm text-gray-500">
                      <span>Original</span>
                      <span className="line-through text-gray-400">
                        {originalPrice}
                      </span>
                    </div>
                  )}
                  <div className="mt-4 flex items-center justify-between border-t pt-4">
                    <span className="text-base font-semibold text-gray-900">
                      Total
                    </span>
                    <span className="text-base font-semibold text-[#D84315]">
                      {displayedPrice}
                    </span>
                  </div>
                </div>
              </>
            )}

            <div className="mt-6">
              <div
                className="inline-flex items-center gap-3 rounded-full border border-green-100 bg-green-50 px-3 py-2"
                role="status"
                aria-live="polite"
              >
                <svg
                  className="h-8 w-12 text-green-600"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M10 2l4 2v4c0 3-2 6-4 7-2-1-4-4-4-7V4l4-2z"
                    stroke="currentColor"
                    strokeWidth="1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M8 9l1.5 1.5L12 8"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <div className="text-sm text-green-800">
                  <div className="font-medium">Secure checkout</div>
                  <div className="text-xs text-green-700">
                    Payments processed securely
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
