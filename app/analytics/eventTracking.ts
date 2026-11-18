/**
 * Google Analytics 4 events for Grow, sent through the Google tag that
 * Google Tag Manager loads (see Analytics.tsx).
 *
 * Nothing is sent until the visitor accepts analytics in the cookie banner.
 * Event and parameter names follow GA4's recommended events where one exists
 * (ecommerce, sign_up, login, search), so GA4's built-in reports work.
 * Parameters used in reports must be registered as custom dimensions in GA4
 * (course_id, course_title, module_title, lesson_title, method, user_role...).
 */
import { GA_MEASUREMENT_ID } from "./Analytics";

declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

type Params = Record<string, unknown>;

const consentGranted = () =>
  typeof document !== "undefined" &&
  /(^|;)\s*ga_consent=granted/.test(document.cookie);

/** True once the visitor has accepted analytics and the Google tag exists. */
export const isGAReady = (): boolean =>
  typeof window !== "undefined" &&
  consentGranted() &&
  typeof window.gtag === "function";

/**
 * Older event names in the codebase, mapped to GA4's recommended ones so
 * GA4 can use them as key events and in its standard reports.
 */
const RENAMED: Record<string, string> = {
  signup_success: "sign_up",
  login_success: "login",
};

/** Sends one event to the GA4 property. */
export const trackEvent = (eventName: string, eventParams?: Params) => {
  if (!isGAReady()) return;
  window.gtag!("event", RENAMED[eventName] ?? eventName, {
    ...eventParams,
    send_to: GA_MEASUREMENT_ID,
  });
};

/** A named button (e.g. "forgot_password"); not every click on the site. */
export const trackButtonClick = (
  buttonId: string,
  buttonText?: string,
  extra?: Params,
) =>
  trackEvent("button_click", {
    button_id: buttonId,
    button_text: buttonText,
    ...extra,
  });

// ─── Who is signed in ──────────────────────────────────────────────────────

/**
 * Ties hits to the signed-in account (its internal id, never the email) so
 * one person on two devices, or on grow and the LMS, counts as one user.
 */
export function setAnalyticsUser(
  user: { id?: string; role?: string } | null | undefined,
) {
  if (typeof window === "undefined" || typeof window.gtag !== "function") return;
  if (!consentGranted()) return;
  window.gtag("set", {
    user_id: user?.id ?? null,
    user_properties: {
      user_role: user?.role ? String(user.role).toLowerCase() : "visitor",
      signed_in: user?.id ? "yes" : "no",
    },
  });
}

/** GA4 browser ids from its cookies, passed to grow-be for server-side purchase hits. */
export function gaIds(): { clientId?: string; sessionId?: string } {
  if (typeof document === "undefined" || !consentGranted()) return {};
  const cookie = (name: string) =>
    document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]+)`))?.[1];
  // _ga = GA1.1.<random>.<timestamp>  → client id "<random>.<timestamp>"
  const clientId = cookie("_ga")?.split(".").slice(-2).join(".");
  // _ga_<STREAM> = GS1.1.<session>.… or GS2.1.s<session>$o…
  const stream = GA_MEASUREMENT_ID.replace(/^G-/, "");
  const raw = cookie(`_ga_${stream}`);
  const sessionId = raw?.match(/^GS\d\.\d\.s?(\d+)/)?.[1];
  return {
    ...(clientId && /^\d+\.\d+$/.test(clientId) ? { clientId } : {}),
    ...(sessionId ? { sessionId } : {}),
  };
}

// ─── Course shop (GA4 ecommerce) ───────────────────────────────────────────

export type AnalyticsCourse = {
  id: string;
  title: string;
  slug?: string | null;
  category?: { name?: string } | null;
  /** Today's USD price (discount applied), when known. */
  price?: number | null;
  /** List price before any discount. */
  listPrice?: number | null;
};

const item = (c: AnalyticsCourse, index?: number, listName?: string) => ({
  item_id: c.id,
  item_name: c.title,
  item_brand: "Grow with AlcanceNG",
  item_category: c.category?.name || undefined,
  ...(c.price != null ? { price: c.price } : {}),
  ...(c.listPrice != null && c.price != null && c.listPrice > c.price
    ? { discount: Number((c.listPrice - c.price).toFixed(2)) }
    : {}),
  ...(index !== undefined ? { index } : {}),
  ...(listName ? { item_list_name: listName } : {}),
  quantity: 1,
});

export const trackViewItemList = (courses: AnalyticsCourse[], listName: string) =>
  courses.length &&
  trackEvent("view_item_list", {
    item_list_name: listName,
    items: courses.slice(0, 50).map((c, i) => item(c, i, listName)),
  });

export const trackSelectItem = (c: AnalyticsCourse, listName: string, index?: number) =>
  trackEvent("select_item", {
    item_list_name: listName,
    items: [item(c, index, listName)],
  });

export const trackViewItem = (c: AnalyticsCourse) =>
  trackEvent("view_item", {
    currency: "USD",
    value: c.price ?? 0,
    course_id: c.id,
    course_title: c.title,
    items: [item(c)],
  });

/** The checkout page opened for a course. */
export const trackBeginCheckout = (c: AnalyticsCourse) =>
  trackEvent("begin_checkout", {
    currency: "USD",
    value: c.price ?? 0,
    course_id: c.id,
    course_title: c.title,
    items: [item(c)],
  });

/** "Pay" clicked: on the way to Paystack. */
export const trackAddPaymentInfo = (c: AnalyticsCourse) =>
  trackEvent("add_payment_info", {
    currency: "USD",
    value: c.price ?? 0,
    payment_type: "paystack",
    course_id: c.id,
    course_title: c.title,
    items: [item(c)],
  });

/**
 * A confirmed payment. grow-be also reports it server-side with the same
 * transaction_id (the payment reference), and GA4 keeps only one purchase
 * per transaction_id, so the two never double count.
 */
export const trackPurchase = (
  c: AnalyticsCourse,
  transactionId: string,
) =>
  trackEvent("purchase", {
    transaction_id: transactionId,
    currency: "USD",
    value: c.price ?? 0,
    course_id: c.id,
    course_title: c.title,
    items: [item(c)],
  });

/** A free course added to the learner's courses. */
export const trackFreeEnrol = (c: AnalyticsCourse) =>
  trackEvent("enrol_free_course", { course_id: c.id, course_title: c.title });

export const trackSearch = (term: string, resultsCount: number) =>
  trackEvent("search", { search_term: term, results_count: resultsCount });

// ─── Learning (LMS) ────────────────────────────────────────────────────────

export type LearningContext = {
  course_id: string;
  course_title: string;
  module_title?: string;
  lesson_id?: string;
  lesson_title?: string;
};

let learning: LearningContext | null = null;

/** The course and lesson open in the LMS, added to learning and video events. */
export const setLearningContext = (ctx: LearningContext | null) => {
  learning = ctx;
};

export const trackLearning = (
  eventName:
    | "course_start"
    | "lesson_start"
    | "lesson_complete"
    | "module_complete"
    | "course_complete"
    | "quiz_submit"
    | "project_submit",
  extra?: Params,
) => trackEvent(eventName, { ...learning, ...extra });

/**
 * Video events with GA4's own names (video_start, video_progress at
 * 10/25/50/75/90%, video_complete), for the YouTube player in lessons.
 */
export const trackVideo = (
  eventName: "video_start" | "video_progress" | "video_complete",
  video: { id: string; title?: string; percent?: number; duration?: number },
) =>
  trackEvent(eventName, {
    ...learning,
    video_provider: "youtube",
    video_url: `https://www.youtube.com/watch?v=${video.id}`,
    video_title: video.title,
    ...(video.percent !== undefined ? { video_percent: video.percent } : {}),
    ...(video.duration ? { video_duration: Math.round(video.duration) } : {}),
  });
