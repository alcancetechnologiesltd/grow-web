import { lmsCourseUrl } from "./lms";

/**
 * Client helpers for one-time course purchases (via /api/purchases/*).
 * A course is priced in USD and paid once in naira; it is then the learner's
 * for as long as Grow runs. Nothing renews.
 */

export type CourseOffer = {
  courseId: string;
  title: string;
  /** false while the course has no price yet. */
  onSale: boolean;
  free: boolean;
  /** Today's price in USD (the discount when one is on). */
  usd: number | null;
  listPriceUsd: number | null;
  discounted: boolean;
  /** Today's naira amount, charged at checkout. */
  ngn: number | null;
  usdToNgn: number | null;
  owned: boolean;
  /** The discount code asked about, if any: the new price, or why not. */
  coupon?:
    | { ok: true; code: string; discountUsd: number; finalUsd: number; finalNgn: number; label: string }
    | { ok: false; code: string; message: string }
    | null;
};

export type Payment = {
  reference: string;
  kind: "course" | "membership";
  courseId: string | null;
  description: string;
  amountNgn: number;
  currency: string | null;
  usd: number | null;
  status: string;
  date: string;
};

export type CheckoutResult =
  | { free: true; enrolled: true; courseId: string }
  | {
      free: false;
      reference: string;
      authorizationUrl: string;
      courseId: string;
      usd: number;
      usdToNgn: number;
      amountNgn: number;
    };

export type VerifyResult = {
  status: string;
  courseId: string;
  courseTitle: string;
  courseUrl: string;
  /** USD paid; set by grow-be for analytics. */
  usd?: number;
};

async function call<T>(
  path: string,
  init: RequestInit = {},
  token?: string | null,
): Promise<T> {
  const headers: Record<string, string> = {
    ...(init.body ? { "Content-Type": "application/json" } : {}),
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`/api/purchases/${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data?.message)
      ? data.message.join(", ")
      : data?.message || data?.error;
    const err = new Error(msg || `Request failed (${res.status})`) as Error & {
      status?: number;
    };
    err.status = res.status;
    throw err;
  }
  return data as T;
}

export const getCourseOffer = (courseId: string, token?: string | null, coupon?: string) =>
  call<CourseOffer>(`courses/${courseId}${coupon ? `?coupon=${encodeURIComponent(coupon)}` : ""}`, {}, token);
export const getMyPayments = (token?: string | null) =>
  call<{ payments: Payment[] }>("me", {}, token);
export const startCourseCheckout = (
  courseId: string,
  callbackUrl: string,
  token?: string | null,
  /** GA4 browser ids, so grow-be can report the purchase to the same visitor. */
  ga?: { clientId?: string; sessionId?: string },
  coupon?: string,
) =>
  call<CheckoutResult>(
    "checkout",
    {
      method: "POST",
      body: JSON.stringify({
        courseId,
        callbackUrl,
        ...(coupon ? { coupon } : {}),
        ...(ga?.clientId ? { gaClientId: ga.clientId } : {}),
        ...(ga?.sessionId ? { gaSessionId: ga.sessionId } : {}),
      }),
    },
    token,
  );
export const verifyPayment = (reference: string, token?: string | null) =>
  call<VerifyResult>(
    "verify",
    { method: "POST", body: JSON.stringify({ reference }) },
    token,
  );

/** Adds a free course to the learner's courses (paid ones are refused). */
export async function enrolInFreeCourse(
  courseId: string,
  token?: string | null,
) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch("/api/enrolments/enrol", {
    method: "POST",
    headers,
    body: JSON.stringify({ courseId }),
  });
  if (res.status === 409) return { enrolled: true };
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || "Could not start the course");
  return data as { enrolled: boolean };
}

/** Course price fields as returned by the course list and course page. */
export type PricedCourse = {
  priceUsd?: number | null;
  discountedPriceUsd?: number | null;
  isDiscountActive?: boolean | null;
};

/** Today's USD price, mirroring grow-be's coursePriceUsd(). null = not on sale. */
export function coursePriceUsd(c: PricedCourse): number | null {
  if (c.priceUsd === null || c.priceUsd === undefined) return null;
  const d = c.discountedPriceUsd;
  if (
    c.isDiscountActive &&
    d !== null &&
    d !== undefined &&
    d >= 0 &&
    d < c.priceUsd
  ) {
    return d;
  }
  return c.priceUsd;
}

/** "$15", "Free" or "Coming soon". */
export function priceLabel(c: PricedCourse): string {
  const usd = coursePriceUsd(c);
  if (usd === null) return "Coming soon";
  return usd === 0 ? "Free" : formatUsd(usd);
}

export const formatUsd = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

/** Whole naira for display ("₦22,538", never "₦22,537.5"). */
export const formatNgn = (n: number) =>
  `₦${Math.round(n).toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/** Where a learner studies a course: the LMS. */
export const learningUrl = (courseId: string) => lmsCourseUrl(courseId);

/** Hub page where a course is bought (or a free one is added). */
export const checkoutPath = (courseId: string) =>
  `/courses/checkout?courseId=${encodeURIComponent(courseId)}`;
