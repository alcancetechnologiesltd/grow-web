"use client";

import {
  gaIds,
  trackAddPaymentInfo,
  trackBeginCheckout,
  trackFreeEnrol,
} from "../../analytics/eventTracking";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Check, Loader2, ShieldCheck } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import Header from "../../components/Header";
import Footer from "../../components/Footer";
import { clearEnrollmentIntent } from "../../../lib/enrollment-intent";
import { fetchCourseById, Course } from "../../../lib/courses-api";
import { coverUrl } from "../../../lib/image";
import {
  CourseOffer,
  formatNgn,
  formatUsd,
  getCourseOffer,
  learningUrl,
  startCourseCheckout,
} from "../../../lib/purchases-api";

/**
 * Buy one course (`/courses/checkout?courseId=...`; older `?slug=...` links
 * are looked up the same way).
 *  - Already owned: straight to the course on the LMS.
 *  - Free: added to the learner's courses with one click.
 *  - Paid: a one-time payment on Paystack, then /checkout/status confirms it
 *    and opens the course. Nothing renews and no card is kept.
 */
export default function CheckoutPage() {
  // useSearchParams needs a Suspense boundary.
  return (
    <Suspense>
      <Checkout />
    </Suspense>
  );
}

function Checkout() {
  const searchParams = useSearchParams();
  const courseIdParam = searchParams.get("courseId");
  const slug = searchParams.get("slug");
  const auth = useAuth();

  const [course, setCourse] = useState<Course | null>(null);
  const [offer, setOffer] = useState<CourseOffer | null>(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Discount code: what was typed, and the one applied to the price.
  const [codeOpen, setCodeOpen] = useState(() => !!searchParams.get("code"));
  const [codeInput, setCodeInput] = useState(() => searchParams.get("code") ?? "");
  const [applied, setApplied] = useState<string>("");
  const [codeBusy, setCodeBusy] = useState(false);

  const authReady = auth.authReady;
  const load = useCallback(async () => {
    // Wait for the stored session: the offer says whether *this* user owns it.
    if (!authReady) return;
    setLoading(true);
    setError(null);
    try {
      const ref = courseIdParam || slug;
      const c = ref ? await fetchCourseById(ref) : null;
      if (!c) throw new Error("Pick a course to buy from the catalogue.");
      setCourse(c);
      // A code from a link (?code=LAUNCH20) is tried straight away.
      const linkCode = searchParams.get("code")?.trim();
      const o = await getCourseOffer(c.id, auth?.token, linkCode || undefined);
      setOffer(o);
      if (o.coupon?.ok) setApplied(o.coupon.code);
    } catch (err) {
      setError((err as Error).message || "Could not load checkout");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseIdParam, slug, auth?.token, authReady]);

  const applyCode = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!offer || !codeInput.trim()) return;
    setCodeBusy(true);
    try {
      const o = await getCourseOffer(offer.courseId, auth?.token, codeInput.trim());
      setOffer(o);
      setApplied(o.coupon?.ok ? o.coupon.code : "");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCodeBusy(false);
    }
  };
  const removeCode = async () => {
    if (!offer) return;
    setApplied("");
    setCodeInput("");
    setOffer(await getCourseOffer(offer.courseId, auth?.token).catch(() => offer));
  };
  const couponOk = offer?.coupon?.ok ? offer.coupon : null;

  useEffect(() => {
    clearEnrollmentIntent();
    load();
  }, [load]);

  // Already theirs: go learn.
  useEffect(() => {
    if (offer?.owned) window.location.replace(learningUrl(offer.courseId));
  }, [offer]);

  // Analytics: checkout opened for a course this user doesn't own yet.
  const asItem = () =>
    offer
      ? {
          id: offer.courseId,
          title: offer.title,
          price: offer.usd,
          listPrice: offer.listPriceUsd,
        }
      : null;
  useEffect(() => {
    const item = asItem();
    if (item && !offer?.owned && offer?.onSale) trackBeginCheckout(item);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [offer?.courseId, offer?.owned]);

  const handleBuy = async () => {
    if (!offer) return;
    if (!auth?.token) {
      auth?.openLogin?.();
      return;
    }
    setPaying(true);
    setError(null);
    try {
      const callback = new URL("/checkout/status", window.location.origin);
      const item = asItem();
      if (item && !offer.free) trackAddPaymentInfo(item);
      const res = await startCourseCheckout(
        offer.courseId,
        callback.toString(),
        auth.token,
        gaIds(),
        applied || undefined,
      );
      if (res.free) {
        if (item) trackFreeEnrol(item);
        window.location.assign(learningUrl(res.courseId));
        return;
      }
      if (!res.authorizationUrl) throw new Error("Payment could not start");
      window.location.href = res.authorizationUrl;
    } catch (err) {
      setError((err as Error).message || "Payment could not start");
      setPaying(false);
    }
  };

  if (offer?.owned) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
        <div className="flex items-center gap-3 text-gray-700">
          <Loader2 className="h-5 w-5 animate-spin" aria-hidden />
          <span>You own this course. Opening it…</span>
        </div>
      </div>
    );
  }

  const usd = offer?.usd ?? null;
  const buyLabel = !authReady
    ? "Buy course"
    : !auth?.token
      ? "Sign in to continue"
      : offer?.free
        ? "Start free course"
        : offer?.coupon?.ok && offer.coupon.finalUsd === 0
          ? "Get it free with your code"
          : offer?.coupon?.ok
            ? `Pay ${formatNgn(offer.coupon.finalNgn)}`
            : offer?.ngn
              ? `Pay ${formatNgn(offer.ngn)}`
              : "Buy course";

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="mx-auto max-w-4xl px-4 py-12">
        <header>
          <h1 className="text-2xl font-bold text-gray-900">
            {offer?.free ? "Get this free course" : "Buy this course"}
          </h1>
          <p className="mt-1 text-sm text-gray-600">
            Pay once and the course is yours for as long as Grow runs. No
            subscription, nothing renews.
          </p>
        </header>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-5">
          <section className="rounded-lg bg-white p-6 shadow lg:col-span-3">
            {loading ? (
              <div className="space-y-3" role="status" aria-busy>
                <div className="h-8 w-40 animate-pulse rounded bg-gray-200" />
                <div className="h-4 w-64 animate-pulse rounded bg-gray-200" />
                <div className="h-4 w-56 animate-pulse rounded bg-gray-200" />
              </div>
            ) : offer && !offer.onSale ? (
              <p className="text-gray-700">
                This course isn&apos;t on sale yet. Check back soon.
              </p>
            ) : offer && usd !== null ? (
              <>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="text-4xl font-bold text-gray-900">
                    {offer.free || couponOk?.finalUsd === 0 ? "Free" : formatUsd(couponOk ? couponOk.finalUsd : usd)}
                  </span>
                  {couponOk ? (
                    <span className="text-lg text-gray-500 line-through">{formatUsd(usd)}</span>
                  ) : offer.discounted && offer.listPriceUsd !== null && (
                    <span className="text-lg text-gray-500 line-through">
                      {formatUsd(offer.listPriceUsd)}
                    </span>
                  )}
                  {!offer.free && (
                    <span className="text-gray-600">one-time payment</span>
                  )}
                </div>
                {!offer.free && offer.ngn && offer.usdToNgn && (couponOk ? couponOk.finalUsd > 0 : true) && (
                  <p className="mt-1 text-sm text-gray-600">
                    You pay {formatNgn(couponOk ? couponOk.finalNgn : offer.ngn)} today ({formatUsd(1)} ={" "}
                    {formatNgn(offer.usdToNgn)}).
                  </p>
                )}

                {!offer.free && (
                  <div className="mt-4">
                    {couponOk ? (
                      <p className="flex items-start gap-2 text-sm text-green-800" role="status">
                        <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
                        <span>
                          Code <strong>{couponOk.code}</strong> applied: {couponOk.label} (you save {formatUsd(couponOk.discountUsd)}).{" "}
                        </span>
                        <button type="button" onClick={removeCode} className="text-gray-600 underline hover:text-gray-900">
                          Remove
                        </button>
                      </p>
                    ) : !codeOpen ? (
                      <button type="button" onClick={() => setCodeOpen(true)} className="text-sm font-medium text-[#D84315] hover:underline">
                        Have a discount code?
                      </button>
                    ) : (
                      <form onSubmit={applyCode} className="flex max-w-sm flex-wrap items-start gap-2">
                        <label htmlFor="coupon" className="sr-only">Discount code</label>
                        <input
                          id="coupon"
                          value={codeInput}
                          onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
                          placeholder="DISCOUNT CODE"
                          autoComplete="off"
                          maxLength={30}
                          aria-invalid={offer.coupon && !offer.coupon.ok ? true : undefined}
                          aria-describedby={offer.coupon && !offer.coupon.ok ? "coupon-error" : undefined}
                          className="min-w-0 flex-1 rounded border border-gray-300 px-3 py-2 text-sm uppercase tracking-wide focus:border-[#D84315] focus:outline-none focus:ring-2 focus:ring-[#D84315]/30"
                        />
                        <button type="submit" disabled={codeBusy || !codeInput.trim()} className="rounded border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50 disabled:opacity-50">
                          {codeBusy ? "Checking…" : "Apply"}
                        </button>
                        {offer.coupon && !offer.coupon.ok && (
                          <p id="coupon-error" role="alert" className="w-full text-sm text-red-700">{offer.coupon.message}</p>
                        )}
                      </form>
                    )}
                  </div>
                )}

                <ul className="mt-6 space-y-3 text-sm text-gray-800">
                  {[
                    "Lifetime access to every lesson, quiz and project in this course",
                    "Track your progress and earn a certificate",
                    "No subscription: nothing is charged again",
                    ...(offer.free
                      ? []
                      : ["Pay by card, bank transfer or USSD"]),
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

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={handleBuy}
                    disabled={paying || !authReady}
                    className="inline-flex items-center gap-2 rounded bg-[#D84315] px-5 py-3 font-medium text-white hover:bg-[#BF360C] disabled:opacity-60"
                  >
                    {paying && (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    )}
                    {buyLabel}
                  </button>
                  <Link
                    href={course ? `/courses/${course.id}` : "/courses"}
                    className="text-sm text-gray-600 hover:text-gray-900"
                  >
                    Back
                  </Link>
                </div>
              </>
            ) : null}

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
                    src={coverUrl(course.thumbnailUrl, 480)}
                    alt=""
                    width={480}
                    height={270}
                    className="mb-4 aspect-video w-full rounded object-cover"
                  />
                )}
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Course
                </p>
                <p className="mt-1 font-medium text-gray-900">{course.title}</p>
                {course.tutorName && (
                  <p className="mt-1 text-sm text-gray-600">
                    with {course.tutorName}
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-gray-600">
                <Link href="/courses" className="underline">
                  Browse the catalogue
                </Link>{" "}
                to pick a course.
              </p>
            )}

            {!offer?.free && (
              <div className="mt-6 flex items-center gap-2 rounded-full border border-green-100 bg-green-50 px-3 py-2 text-sm text-green-800">
                <ShieldCheck className="h-5 w-5 text-green-600" aria-hidden />
                Secure payment by Paystack
              </div>
            )}
          </aside>
        </div>
      </div>
      <Footer />
    </div>
  );
}
