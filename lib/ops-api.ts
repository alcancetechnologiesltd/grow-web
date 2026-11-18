/**
 * Super admin operations (via /api/builder → grow-be /admin/*): one user's
 * support view and fixes, payments, the audit log, and later tools.
 */

export async function opsCall<T>(
  path: string,
  token?: string | null,
  init: { method?: string; body?: unknown } = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(`/api/builder/${path}`, {
    method: init.method ?? "GET",
    headers,
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data?.message) ? data.message.join(", ") : data?.message || data?.error;
    throw new Error(msg && msg !== "Invalid input" ? msg : `Request failed (${res.status})`);
  }
  return data as T;
}

export const qs = (q: Record<string, string | number | undefined | null>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (v !== undefined && v !== null && v !== "") p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
};

// ─── Audit ───────────────────────────────────────────────────────────────

export type AuditEntry = {
  id: string;
  actorId: string | null;
  actorName: string | null;
  action: string;
  targetType: string | null;
  targetId: string | null;
  summary: string;
  ip: string | null;
  createdAt: string;
};

export const fetchAudit = (
  token: string | null | undefined,
  q: { action?: string; targetType?: string; targetId?: string; page?: number; limit?: number },
) => opsCall<{ items: AuditEntry[]; total: number; page: number; limit: number }>(`admin/audit${qs(q)}`, token);

// ─── One user ────────────────────────────────────────────────────────────

export type UserDetail = {
  id: string;
  name: string | null;
  role: string;
  phone: string | null;
  createdAt: string;
  lastSeen: string | null;
  deletedAt: string | null;
  suspendedAt: string | null;
  suspendedReason: string | null;
  auth: {
    email: string;
    provider: string;
    emailVerified: boolean;
    lastLogin: string | null;
    lastLoginIp: string | null;
    failedLoginAttempts: number;
    lockedUntil: string | null;
  } | null;
  enrolments: {
    courseId: string;
    title: string;
    slug: string;
    active: boolean;
    enrolledAt: string;
    via: string | null;
    progress: number;
    status: string | null;
    lastAccessed: string | null;
  }[];
  payments: {
    id: string;
    reference: string;
    amount: number;
    status: string;
    channel: string | null;
    courseTitle: string | null;
    createdAt: string;
  }[];
  email: { status: string; source: string; consentAt: string | null; unsubscribedAt: string | null } | null;
  certificates: { id: string; courseId: string; serial: string; status: string; issuedAt: string | null; courseTitle: string }[];
  counts: { submissions: number; quizAttempts: number };
  history: AuditEntry[];
};

export const fetchUserDetail = (token: string | null | undefined, id: string) =>
  opsCall<UserDetail>(`admin/users/${id}`, token);

export type UserAction =
  | "resend-verification"
  | "verify-email"
  | "password-reset"
  | "sign-out"
  | "unlock"
  | "suspend"
  | "unsuspend";

export const userAction = (token: string | null | undefined, id: string, action: UserAction, reason?: string) =>
  opsCall<{ ok: true }>(`admin/users/${id}/${action}`, token, { method: "POST", body: reason ? { reason } : {} });

export const grantCourse = (token: string | null | undefined, id: string, courseId: string, note?: string) =>
  opsCall<{ ok: true }>(`admin/users/${id}/courses`, token, { method: "POST", body: { courseId, note } });

export const revokeCourse = (token: string | null | undefined, id: string, courseId: string, reason?: string) =>
  opsCall<{ ok: true }>(`admin/users/${id}/courses/${courseId}/revoke`, token, { method: "POST", body: { reason } });

export const deleteUserAccount = (token: string | null | undefined, id: string) =>
  opsCall<{ ok: true }>(`admin/users/${id}`, token, { method: "DELETE" });

// ─── Payments ────────────────────────────────────────────────────────────

export type PaymentStatus = "PENDING" | "ERRORED" | "COMPLETE" | "FAILED" | "REFUNDED";

export type PaymentRow = {
  id: string;
  reference: string;
  amountNgn: number;
  status: PaymentStatus;
  channel: string | null;
  courseId: string | null;
  courseTitle: string | null;
  usd: number | null;
  user: { id: string; name: string | null; email: string | null };
  createdAt: string;
  stale: boolean;
};

export type PaymentSummary = {
  days: number;
  completed: number;
  revenueNgn: number;
  pending: number;
  failed: number;
  refunded: number;
  started: number;
  conversion: number | null;
  staleLastWeek: number;
  todayNgn: number;
  todayCount: number;
};

export const fetchPayments = (
  token: string | null | undefined,
  q: { search?: string; status?: string; days?: number; page?: number; limit?: number },
) => opsCall<{ items: PaymentRow[]; total: number; page: number; limit: number }>(`admin/payments${qs(q)}`, token);

export const fetchPaymentSummary = (token: string | null | undefined, days = 30) =>
  opsCall<PaymentSummary>(`admin/payments-summary${qs({ days })}`, token);

export const fetchPayment = (token: string | null | undefined, reference: string) =>
  opsCall<any>(`admin/payments/${encodeURIComponent(reference)}`, token);

export const recheckPayment = (token: string | null | undefined, reference: string) =>
  opsCall<{ before: string; status: string; provider: string | null }>(
    `admin/payments/${encodeURIComponent(reference)}/recheck`,
    token,
    { method: "POST" },
  );

export const refundPayment = (token: string | null | undefined, reference: string, reason?: string) =>
  opsCall<{ ok: true }>(`admin/payments/${encodeURIComponent(reference)}/refund`, token, {
    method: "POST",
    body: { reason },
  });

// ─── Formatting ──────────────────────────────────────────────────────────

export const naira = (n: number) =>
  `₦${n.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;

export const dateTime = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "–";

// ─── Project reviews ─────────────────────────────────────────────────────

export type ReviewItem = {
  kind: "project" | "milestone";
  id: string;
  title: string;
  course: { id: string; title: string };
  user: { id: string; name: string | null; email: string | null };
  repoUrls: string[];
  note: string | null;
  submittedAt: string;
  grade: number | null;
  feedback: string | null;
  outcome: "passed" | "needs_work" | null;
  gradedAt: string | null;
  graderName: string | null;
};

export type ReviewPage = {
  items: ReviewItem[];
  total: number;
  page: number;
  limit: number;
  counts: { pending: number; reviewed: number; oldestPendingDays: number | null };
};

export const fetchReviews = (
  token: string | null | undefined,
  q: { status?: "pending" | "reviewed"; courseId?: string; page?: number; limit?: number },
) => opsCall<ReviewPage>(`admin/reviews${qs(q)}`, token);

export const gradeSubmission = (
  token: string | null | undefined,
  kind: "project" | "milestone",
  id: string,
  body: { grade: number; outcome: "passed" | "needs_work"; feedback: string },
) => opsCall<{ ok: true }>(`admin/reviews/${kind}/${id}/grade`, token, { method: "POST", body });

// ─── Certificates ────────────────────────────────────────────────────────

export type CertificateRow = {
  id: string;
  serial: string;
  status: "PENDING" | "ISSUED" | "VERIFIED" | "REVOKED";
  issuedAt: string | null;
  course: string;
  user: { id: string; name: string | null; email: string | null };
  url: string;
  reason: string | null;
};

export const fetchCertificates = (
  token: string | null | undefined,
  q: { search?: string; status?: string; page?: number; limit?: number },
) =>
  opsCall<{ items: CertificateRow[]; total: number; page: number; limit: number; counts: Record<string, number> }>(
    `admin/certificates${qs(q)}`,
    token,
  );

export const issueCertificate = (token: string | null | undefined, userId: string, courseId: string, note?: string) =>
  opsCall<{ id: string; serial: string }>("admin/certificates", token, { method: "POST", body: { userId, courseId, note } });

export const revokeCertificate = (token: string | null | undefined, id: string, reason?: string) =>
  opsCall<{ ok: true }>(`admin/certificates/${id}/revoke`, token, { method: "POST", body: { reason } });

export const reinstateCertificate = (token: string | null | undefined, id: string) =>
  opsCall<{ ok: true }>(`admin/certificates/${id}/reinstate`, token, { method: "POST" });

// ─── System health, errors, alerts, content ──────────────────────────────

export type HealthCheck = { key: string; label: string; status: "ok" | "warn" | "down"; detail: string; ms?: number };
export type HealthReport = {
  status: "ok" | "warn" | "down";
  checkedAt: string;
  checks: HealthCheck[];
  server: { commit: string | null; builtAt: string | null; node: string; uptimeSeconds: number; memoryMb: number; heapMb: number };
};
export type ErrorRow = {
  id: string;
  status: number;
  method: string;
  route: string;
  message: string;
  stack: string | null;
  count: number;
  firstSeen: string;
  lastSeen: string;
  lastRequestId: string | null;
  resolvedAt: string | null;
};
export type AlertSettings = { recipients: string[]; digest: boolean; instant: boolean; effectiveRecipients: string[] };
export type ContentIssue = { severity: "error" | "warning" | "info"; type: string; courseId: string; courseTitle: string; where: string; message: string };
export type ContentReport = { ranAt: string | null; durationMs?: number; coursesChecked?: number; videosChecked?: number; issues: ContentIssue[] };

export const fetchHealth = (token?: string | null) => opsCall<HealthReport>("admin/health", token);
export const fetchErrors = (token: string | null | undefined, q: { days?: number; includeResolved?: boolean }) =>
  opsCall<{ items: ErrorRow[] }>(`admin/errors${qs({ days: q.days, includeResolved: q.includeResolved ? "true" : undefined })}`, token);
export const resolveError = (token: string | null | undefined, id: string) =>
  opsCall<{ ok: true }>(`admin/errors/${id}/resolve`, token, { method: "POST" });
export const fetchAlertSettings = (token?: string | null) => opsCall<AlertSettings>("admin/alerts", token);
export const saveAlertSettings = (token: string | null | undefined, body: Partial<AlertSettings>) =>
  opsCall<AlertSettings>("admin/alerts", token, { method: "PUT", body });
export const sendDigestNow = (token?: string | null) =>
  opsCall<{ sentTo: string[] }>("admin/alerts/digest", token, { method: "POST" });
export const fetchContentHealth = (token?: string | null) => opsCall<ContentReport>("admin/content-health", token);
export const runContentHealth = (token?: string | null) =>
  opsCall<ContentReport>("admin/content-health/run", token, { method: "POST" });

// ─── Insights ────────────────────────────────────────────────────────────

export type FunnelReport = {
  days: number;
  cohort: { signups: number; verified: number; startedCheckout: number; paid: number; ownsCourse: number; learning: number };
  window: { checkoutsStarted: number; paid: number; conversion: number | null; revenueNgn: number; averageOrderNgn: number | null; buyers: number; refunds: number };
  repeatBuyers: { repeat: number; buyers: number };
  months: { month: string; sales: number; revenueNgn: number }[];
  courses: { courseId: string; title: string; sales: number; checkouts: number; conversion: number | null; revenueNgn: number }[];
};
export type LearningRow = {
  courseId: string;
  title: string;
  published: boolean;
  owners: number;
  started: number;
  completed: number;
  avgProgress: number;
  retention7: number | null;
  retention30: number | null;
};
export type CourseLearning = {
  courseId: string;
  title: string;
  owners: number;
  lessons: { lessonId: string; title: string; module: string; completed: number; dropFromPrevious: number }[];
  quizzes: {
    quizId: string;
    title: string;
    learners: number;
    attempts: number;
    firstTryPassRate: number | null;
    eventuallyPassed: number | null;
    averageScore: number | null;
    hardest: { number: number; text: string; answered: number; wrong: number; wrongRate: number | null }[];
  }[];
};
export type SearchReport = {
  days: number;
  searches: number;
  emptyRate: number | null;
  distinctTerms: number;
  top: { term: string; count: number; avgResults: number; last: string }[];
  empty: { term: string; count: number; last: string }[];
};

export const fetchFunnel = (token: string | null | undefined, days = 30) => opsCall<FunnelReport>(`admin/insights/funnel${qs({ days })}`, token);
export const fetchLearning = (token?: string | null) => opsCall<{ items: LearningRow[] }>("admin/insights/learning", token);
export const fetchCourseLearning = (token: string | null | undefined, courseId: string) =>
  opsCall<CourseLearning>(`admin/insights/learning/${courseId}`, token);
export const fetchSearchInsights = (token: string | null | undefined, days = 30) =>
  opsCall<SearchReport>(`admin/insights/search${qs({ days })}`, token);

export const pct = (v: number | null | undefined) => (v == null ? "–" : `${Math.round(v * 100)}%`);

// ─── Coupons ─────────────────────────────────────────────────────────────

export type Coupon = {
  id: string;
  code: string;
  description: string | null;
  kind: "PERCENT" | "FIXED_USD";
  value: number;
  courseIds: string[];
  maxRedemptions: number | null;
  perUserLimit: number;
  startsAt: string | null;
  expiresAt: string | null;
  active: boolean;
  redemptions: number;
  discountGivenUsd: number;
  createdAt: string;
};
export type CouponInput = Partial<Omit<Coupon, "id" | "redemptions" | "discountGivenUsd" | "createdAt">>;

export const fetchCoupons = (token?: string | null) => opsCall<{ items: Coupon[] }>("admin/coupons", token);
export const createCoupon = (token: string | null | undefined, body: CouponInput) =>
  opsCall<Coupon>("admin/coupons", token, { method: "POST", body });
export const updateCoupon = (token: string | null | undefined, id: string, body: CouponInput) =>
  opsCall<Coupon>(`admin/coupons/${id}`, token, { method: "PATCH", body });
export const fetchRedemptions = (token: string | null | undefined, id: string) =>
  opsCall<{ items: { id: string; createdAt: string; discountUsd: number; reference: string | null; course: string | null; user: { id: string; name: string | null; email: string | null } }[] }>(
    `admin/coupons/${id}/redemptions`,
    token,
  );

// ─── Site banner and maintenance ─────────────────────────────────────────

export type Banner = {
  active: boolean;
  message: string;
  linkUrl: string | null;
  linkLabel: string | null;
  tone: "info" | "promo" | "warning";
  startsAt: string | null;
  endsAt: string | null;
  version?: string;
};
export type Maintenance = { active: boolean; message: string; endsAt: string | null };

export const fetchSiteSettings = (token?: string | null) => opsCall<{ banner: Banner; maintenance: Maintenance }>("admin/site", token);
export const saveSiteSettings = (token: string | null | undefined, body: { banner?: Partial<Banner>; maintenance?: Partial<Maintenance> }) =>
  opsCall<{ banner: Banner; maintenance: Maintenance }>("admin/site", token, { method: "PUT", body });
