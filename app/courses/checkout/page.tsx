"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Check, Loader2, ShieldCheck } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import { clearEnrollmentIntent } from "../../../lib/enrollment-intent";
import {
  fetchCourseById,
  fetchCourseBySlug,
  Course,
} from "../../../lib/courses-api";
import {
  enrolInCourse,
  formatNgn,
  formatUsd,
  getMyMembership,
  getPricing,
  learningUrl,
  MyMembership,
  Pricing,
  startCheckout,
} from "../../../lib/membership-api";

/**
 * Membership checkout. Reached from any course's enrol button
 * (`/courses/checkout?courseId=...`) or from billing (no course).
 *  - Active members: the course is added to their courses and they go learn.
 *  - Everyone else: pay for all-access membership on Paystack, then
 *    /checkout/status confirms the payment and starts the course.
 */
export default function CheckoutPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const courseIdParam = searchParams.get("courseId");
  const slug = searchParams.get("slug");
  const auth = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [pricing, setPricing] = useState<Pricing | null>(null);
  const [mine, setMine] = useState<MyMembership | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const courseId = course?.id || courseIdParam;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [c, p, m] = await Promise.all([
        courseIdParam
          ? fetchCourseById(courseIdParam)
          : slug
            ? fetchCourseBySlug(slug)
            : Promise.resolve(null),
        getPricing(),
        auth?.token ? getMyMembership(auth.token) : Promise.resolve(null),
      ]);
      setCourse(c);
      setPricing(p);
      setMine(m);
    } catch (err) {
      setError((err as Error).message || "Could not load checkout");
    } finally {
      setLoading(false);
    }
  }, [courseIdParam, slug, auth?.token]);

  useEffect(() => {
    clearEnrollmentIntent();
    load();
  }, [load]);

  const active = !!mine?.membership?.active;
  // Anyone who has had a membership pays the monthly price (lapsed members
  // renewing, and members without a saved card renewing early).
  const returning = !!mine?.membership;
  const autoRenewing =
    active && !!mine?.membership?.autoRenew && !!mine?.membership?.card;

  // Opened from billing (no course) while a card renews automatically:
  // nothing to pay here.
  useEffect(() => {
    if (autoRenewing && !courseId) router.replace("/member-area/billing");
  }, [autoRenewing, courseId, router]);

  // Members don't pay per course: add it to their courses and go learn.
  useEffect(() => {
    if (!active || !courseId || starting) return;
    setStarting(true);
    enrolInCourse(courseId, auth?.token)
      .then(() => router.replace(learningUrl(courseId)))
      .catch((err) => {
        setError((err as Error).message);
        setStarting(false);
      });
  }, [active, courseId, auth?.token, router, starting]);

  const handlePay = async () => {
    if (!auth?.token) {
      auth?.openLogin?.();
      return;
    }
    setPaying(true);
    setError(null);
    try {
      const origin = window.location.origin;
      const callback = new URL("/checkout/status", origin);
      if (courseId) callback.searchParams.set("courseId", courseId);
      const res = await startCheckout(callback.toString(), auth.token);
      if (!res.authorizationUrl) throw new Error("Payment could not start");
      window.location.href = res.authorizationUrl;
    } catch (err) {
      setError((err as Error).message || "Payment could not start");
      setPaying(false);
    }
  };

  const plan = pricing
    ? returning
      ? {
          title: "Renew your access",
          usd: pricing.monthly.usd,
          ngn: pricing.monthly.ngn,
          period: "1 month",
        }
      : {
          title: "Get full access",
          usd: pricing.initial.usd,
          ngn: pricing.initial.ngn,
          period: `${pricing.initial.months} months`,
        }
    : null;

  if (active && courseId) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="flex items-center gap-3 text-gray-700">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          {error ? (
            <span className="text-red-700">{error}</span>
          ) : (
            <span>Starting your course…</span>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-4xl">
        <header>
          <h1 className="text-2xl font-bold text-gray-900">
            {plan?.title ?? "Get full access"}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            One membership unlocks every course on Grow, including new ones as
            they are added.
          </p>
        </header>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <section className="rounded-lg bg-white p-6 shadow lg:col-span-3">
            {loading || !pricing || !plan ? (
              <div className="space-y-3" role="status" aria-busy>
                <div className="h-8 w-40 animate-pulse rounded bg-gray-200" />
                <div className="h-4 w-64 animate-pulse rounded bg-gray-200" />
                <div className="h-4 w-56 animate-pulse rounded bg-gray-200" />
              </div>
            ) : (
              <>
                <div className="flex items-baseline gap-2">
                  <span className="text-4xl font-bold text-gray-900">
                    {formatUsd(plan.usd)}
                  </span>
                  <span className="text-gray-600">for {plan.period}</span>
                </div>
                <p className="mt-1 text-sm text-gray-600">
                  You pay {formatNgn(plan.ngn)} today ({formatUsd(1)} ={" "}
                  {formatNgn(pricing.usdToNgn)}).
                </p>

                <ul className="mt-6 space-y-3 text-sm text-gray-800">
                  {[
                    "Every course, every learning path",
                    "Track your progress and earn certificates",
                    `Then ${formatUsd(pricing.monthly.usd)} a month, in naira at the day's rate`,
                    "Pay by card, bank transfer or USSD",
                  ].map((item) => (
                    <li key={item} className="flex gap-2">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#D84315]"
                        aria-hidden
                      />
                      {item}
                    </li>
                  ))}
                </ul>

                <p className="mt-6 text-xs leading-relaxed text-gray-500">
                  If you pay by card, it&apos;s saved securely by Paystack and
                  charged {formatUsd(pricing.monthly.usd)} (in naira) every
                  month after your first {returning ? "month" : plan.period},
                  until you cancel. We email you 3 days before each charge, and
                  if a renewal payment fails, access pauses until you renew. If
                  you pay another way, nothing renews automatically: we email
                  you before your access ends so you can renew.
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handlePay}
                    disabled={paying}
                    className="inline-flex items-center gap-2 rounded bg-[#D84315] px-5 py-3 font-medium text-white hover:bg-[#BF360C] disabled:opacity-60"
                  >
                    {paying && (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    )}
                    {auth?.token
                      ? `Pay ${formatNgn(plan.ngn)}`
                      : "Sign in to continue"}
                  </button>
                  <Link
                    href={course?.slug ? `/courses/${course.slug}` : "/courses"}
                    className="text-sm text-gray-600 hover:text-gray-900"
                  >
                    Back
                  </Link>
                </div>
              </>
            )}

            {error && (
              <div className="mt-4 rounded border border-red-100 bg-red-50 p-3 text-sm text-red-800">
                {error}{" "}
                <button onClick={() => load()} className="ml-2 underline">
                  Retry
                </button>
              </div>
            )}
          </section>

          <aside className="rounded-lg bg-white p-6 shadow lg:col-span-2">
            {course ? (
              <>
                {course.thumbnailUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={course.thumbnailUrl}
                    alt=""
                    className="mb-4 aspect-video w-full rounded object-cover"
                  />
                )}
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Start with
                </p>
                <p className="mt-1 font-medium text-gray-900">{course.title}</p>
                <p className="mt-2 text-sm text-gray-600">
                  Included in your membership, along with every other course.
                </p>
              </>
            ) : (
              <p className="text-sm text-gray-600">
                Your membership includes every course on Grow.
              </p>
            )}

            <div className="mt-6 flex items-center gap-2 rounded-full border border-green-100 bg-green-50 px-3 py-2 text-sm text-green-800">
              <ShieldCheck className="h-5 w-5 text-green-600" aria-hidden />
              Secure payment by Paystack
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
