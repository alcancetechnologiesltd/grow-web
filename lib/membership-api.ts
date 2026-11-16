import { lmsCourseUrl } from "./lms";

/** Client helpers for the all-access membership (via /api/membership/*). */

export type Pricing = {
  currency: "USD";
  initial: { usd: number; months: number; ngn: number };
  monthly: { usd: number; ngn: number };
  usdToNgn: number;
  rateSource: "admin" | "market";
};

export type MembershipInfo = {
  status: "ACTIVE" | "LAPSED";
  active: boolean;
  accessUntil: string;
  autoRenew: boolean;
  nextChargeAt: string | null;
  nextChargeUsd: number | null;
  card: {
    brand: string | null;
    last4: string;
    expMonth: string | null;
    expYear: string | null;
  } | null;
  startedAt: string;
  lapsedAt: string | null;
  lapseReason: "payment_failed" | "cancelled" | "no_card" | null;
};

export type Payment = {
  reference: string;
  amountNgn: number;
  currency: string | null;
  status: string;
  kind: "initial" | "monthly" | "renewal" | null;
  usd: number | null;
  date: string;
};

export type MyMembership = {
  membership: MembershipInfo | null;
  payments: Payment[];
};

export type CheckoutResult = {
  reference: string;
  authorizationUrl: string;
  plan: "initial" | "monthly";
  months: number;
  usd: number;
  usdToNgn: number;
  amountNgn: number;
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
  const res = await fetch(`/api/membership/${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data?.message)
      ? data.message.join(", ")
      : data?.message || data?.error;
    throw new Error(msg || `Request failed (${res.status})`);
  }
  return data as T;
}

export const getPricing = () => call<Pricing>("pricing");
export const getMyMembership = (token?: string | null) =>
  call<MyMembership>("me", {}, token);
export const startCheckout = (callbackUrl: string, token?: string | null) =>
  call<CheckoutResult>(
    "checkout",
    { method: "POST", body: JSON.stringify({ callbackUrl }) },
    token,
  );
export const verifyPayment = (reference: string, token?: string | null) =>
  call<{ status: string; membership: MyMembership }>(
    "verify",
    { method: "POST", body: JSON.stringify({ reference }) },
    token,
  );
export const cancelRenewal = (token?: string | null) =>
  call<MyMembership>("cancel", { method: "POST" }, token);
export const resumeRenewal = (token?: string | null) =>
  call<MyMembership>("resume", { method: "POST" }, token);

/** Adds a course to the member's courses (free while membership is active). */
export async function enrolInCourse(courseId: string, token?: string | null) {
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

export const formatUsd = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

export const formatNgn = (n: number) =>
  `₦${n.toLocaleString("en-NG", { maximumFractionDigits: 2 })}`;

export const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/** Where a member learns a course: the LMS. */
export const learningUrl = (courseId: string) => lmsCourseUrl(courseId);
