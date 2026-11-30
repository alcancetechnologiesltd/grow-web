/**
 * Marketing email: the public sign-up and unsubscribe calls
 * (/api/marketing), the learner's own preference, and the super admin's
 * subscribers and campaigns (/api/builder/admin/email).
 */

async function request<T>(
  url: string,
  init: { method?: string; body?: unknown; token?: string | null } = {},
): Promise<T> {
  const headers: Record<string, string> = {};
  if (init.body !== undefined) headers["Content-Type"] = "application/json";
  if (init.token) headers.Authorization = `Bearer ${init.token}`;
  const res = await fetch(url, {
    method: init.method ?? "GET",
    headers,
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = Array.isArray(data?.message)
      ? data.message.join(", ")
      : data?.message || data?.error;
    throw new Error(
      res.status === 429
        ? "Too many tries. Please wait a minute and try again."
        : msg || `Request failed (${res.status})`,
    );
  }
  return data as T;
}

// ─── Public ──────────────────────────────────────────────────────────────

export type SubscriberStatus = "PENDING" | "SUBSCRIBED" | "UNSUBSCRIBED";

export const subscribe = (email: string, source = "footer") =>
  request<{ ok: true }>("/api/marketing/subscribe", {
    method: "POST",
    body: { email, source },
  });

export const confirmSubscription = (token: string) =>
  request<{ email: string; status: SubscriberStatus }>("/api/marketing/confirm", {
    method: "POST",
    body: { token },
  });

export const emailPreferences = (token: string) =>
  request<{ email: string; status: SubscriberStatus }>(
    `/api/marketing/preferences?t=${encodeURIComponent(token)}`,
  );

export const unsubscribe = (token: string, reason?: string) =>
  request<{ email: string; status: SubscriberStatus }>("/api/marketing/unsubscribe", {
    method: "POST",
    body: { token, reason },
  });

export const resubscribe = (token: string) =>
  request<{ email: string; status: SubscriberStatus }>("/api/marketing/resubscribe", {
    method: "POST",
    body: { token },
  });

export type MyEmailPreference = {
  email: string;
  marketing: boolean;
  /** Course reminder emails (service emails, separate from marketing). */
  courseReminders: boolean;
  status: SubscriberStatus | null;
  pendingConfirmation: boolean;
  since: string | null;
};

export const myEmailPreference = (token?: string | null) =>
  request<MyEmailPreference>("/api/marketing/me", { token });

export const setMyEmailPreference = (
  change: { marketing?: boolean; courseReminders?: boolean },
  token?: string | null,
) =>
  request<MyEmailPreference>("/api/marketing/me", {
    method: "PUT",
    body: change,
    token,
  });

// ─── Course reminders (link at the bottom of every reminder) ─────────────

export type ReminderStatus = { email: string; reminders: boolean };

export const reminderStatus = (token: string) =>
  request<ReminderStatus>(`/api/marketing/reminders?t=${encodeURIComponent(token)}`);

export const setReminders = (token: string, on: boolean) =>
  request<ReminderStatus>(`/api/marketing/reminders/${on ? "resume" : "stop"}`, {
    method: "POST",
    body: { token },
  });

// ─── Super admin ─────────────────────────────────────────────────────────

const admin = <T>(
  path: string,
  token?: string | null,
  init: { method?: string; body?: unknown } = {},
) => request<T>(`/api/builder/admin/email/${path}`, { ...init, token });

export type EmailOverview = {
  subscribed: number;
  pending: number;
  unsubscribed: number;
  joinedLast30Days: number;
  leftLast30Days: number;
  sentLastDay: number;
  sending: number;
  limits: { perMinute: number; perDay: number };
};

export type Subscriber = {
  id: string;
  email: string;
  name: string | null;
  hasAccount: boolean;
  emailVerified: boolean;
  courses: number;
  status: SubscriberStatus;
  source: string;
  consentAt: string | null;
  unsubscribedAt: string | null;
  unsubscribeReason: string | null;
  updatedAt: string;
};

export type SubscriberPage = {
  items: Subscriber[];
  total: number;
  page: number;
  limit: number;
};

export type Audience =
  | "ALL"
  | "LEARNERS"
  | "NO_COURSE"
  | "COURSE"
  | "NOT_COURSE"
  | "COURSE_INACTIVE";
export type CampaignStatus = "DRAFT" | "SENDING" | "SENT" | "CANCELLED";

export type CampaignFields = {
  name: string;
  subject: string;
  preheader: string | null;
  body: string;
  ctaLabel: string | null;
  ctaUrl: string | null;
  audience: Audience;
  audienceCourseId: string | null;
  /** COURSE_INACTIVE only: days without activity in the course. */
  audienceInactiveDays: number | null;
};

export type Campaign = CampaignFields & {
  id: string;
  status: CampaignStatus;
  recipientCount: number;
  sentCount: number;
  failedCount: number;
  startedAt: string | null;
  finishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  createdByName: string | null;
  progress?: Partial<Record<"PENDING" | "SENDING" | "SENT" | "FAILED" | "SKIPPED", number>>;
  failures?: { email: string; error: string | null }[];
  limits?: { perMinute: number; perDay: number };
};

export const fetchEmailOverview = (token?: string | null) =>
  admin<EmailOverview>("overview", token);

const qs = (q: Record<string, string | number | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (v !== undefined && v !== "") p.set(k, String(v));
  const s = p.toString();
  return s ? `?${s}` : "";
};

export const fetchSubscribers = (
  token: string | null | undefined,
  q: { search?: string; status?: string; page?: number; limit?: number },
) => admin<SubscriberPage>(`subscribers${qs(q)}`, token);

/** The CSV as a file download. */
export async function downloadSubscribersCsv(
  token: string | null | undefined,
  q: { search?: string; status?: string },
) {
  const res = await fetch(`/api/builder/admin/email/subscribers/export${qs(q)}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Export failed (${res.status})`);
  const blob = await res.blob();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `grow-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

export const inviteSubscriber = (token: string | null | undefined, email: string) =>
  admin<{ ok: true }>("subscribers", token, { method: "POST", body: { email } });

export const addAllAccounts = (token: string | null | undefined) =>
  admin<{ checked: number; added: number; notified: number; skipped: number }>(
    "subscribers/add-accounts",
    token,
    { method: "POST" },
  );

export const adminUnsubscribe = (token: string | null | undefined, id: string) =>
  admin<{ ok: true }>(`subscribers/${id}/unsubscribe`, token, { method: "POST" });

export const deleteSubscriber = (token: string | null | undefined, id: string) =>
  admin<{ ok: true }>(`subscribers/${id}`, token, { method: "DELETE" });

export const audienceCount = (
  token: string | null | undefined,
  audience: Audience,
  courseId?: string | null,
  days?: number | null,
) =>
  admin<{ count: number }>(
    `audience${qs({ audience, courseId: courseId ?? undefined, days: days ?? undefined })}`,
    token,
  );

export type InactiveLearner = {
  userId: string;
  name: string | null;
  email: string | null;
  enrolledAt: string | null;
  /** Last lesson opened or completed in the course; null if never started. */
  lastActive: string | null;
  progress: number;
  completedLessons: number;
  /** Gets the reminder; otherwise `blocked` says why not. */
  reachable: boolean;
  blocked: "reminders_off" | "unverified" | "suspended" | null;
};

/** Learners who haven't finished a course and have gone quiet in it. */
export const fetchInactiveLearners = (
  token: string | null | undefined,
  courseId: string,
  days?: number | null,
) =>
  admin<{ days: number; total: number; reachable: number; items: InactiveLearner[] }>(
    `inactive-learners${qs({ courseId, days: days ?? undefined })}`,
    token,
  );

export const DEFAULT_INACTIVE_DAYS = 3;
export const INACTIVE_DAY_OPTIONS = [1, 2, 3, 5, 7, 14, 30];

export const fetchCampaigns = (token?: string | null) =>
  admin<{ items: Campaign[] }>("campaigns", token);

export const fetchCampaign = (token: string | null | undefined, id: string) =>
  admin<Campaign>(`campaigns/${id}`, token);

export const createCampaign = (token: string | null | undefined, body: Partial<CampaignFields>) =>
  admin<Campaign>("campaigns", token, { method: "POST", body });

export const updateCampaign = (
  token: string | null | undefined,
  id: string,
  body: Partial<CampaignFields>,
) => admin<Campaign>(`campaigns/${id}`, token, { method: "PATCH", body });

export const deleteCampaign = (token: string | null | undefined, id: string) =>
  admin<{ ok: true }>(`campaigns/${id}`, token, { method: "DELETE" });

export const duplicateCampaign = (token: string | null | undefined, id: string) =>
  admin<Campaign>(`campaigns/${id}/duplicate`, token, { method: "POST" });

export const previewCampaign = (token: string | null | undefined, body: Partial<CampaignFields>) =>
  admin<{ html: string; subject: string }>("campaigns/preview", token, {
    method: "POST",
    body,
  });

export const sendTestCampaign = (token: string | null | undefined, id: string, to?: string) =>
  admin<{ ok: true; to: string }>(`campaigns/${id}/test`, token, {
    method: "POST",
    body: to ? { to } : {},
  });

export const startCampaign = (token: string | null | undefined, id: string) =>
  admin<Campaign>(`campaigns/${id}/send`, token, { method: "POST" });

export const cancelCampaign = (token: string | null | undefined, id: string) =>
  admin<Campaign>(`campaigns/${id}/cancel`, token, { method: "POST" });

export const AUDIENCE_LABEL: Record<Audience, string> = {
  ALL: "Everyone subscribed",
  LEARNERS: "Learners who own a course",
  NO_COURSE: "Subscribers without a course yet",
  COURSE: "Owners of a specific course",
  NOT_COURSE: "Subscribers who don't own a specific course",
  COURSE_INACTIVE: "Course reminder: learners inactive in a course",
};

// ─── Automatic course reminders ──────────────────────────────────────────

export type AutoReminderSettings = {
  enabled: boolean;
  days: number;
  maxPerSpell: number;
  subject: string;
  preheader: string;
  body: string;
  ctaLabel: string;
};

export type AutoReminderRun = {
  at: string;
  trigger: "schedule" | "manual";
  courses: { courseId: string; title: string; queued: number; campaignId: string | null }[];
  queued: number;
  error?: string;
};

export type AutoReminderState = {
  settings: AutoReminderSettings;
  lastRun: AutoReminderRun | null;
  runTime: string;
  followUpGapDays: number;
};

export const fetchAutoReminders = (token?: string | null) =>
  admin<AutoReminderState>("auto-reminders", token);

export const saveAutoReminders = (
  token: string | null | undefined,
  body: Partial<AutoReminderSettings>,
) => admin<AutoReminderState>("auto-reminders", token, { method: "PUT", body });

export const previewAutoReminders = (token?: string | null) =>
  admin<{
    due: number;
    courses: { courseId: string; title: string; inactive: number; due: number }[];
  }>("auto-reminders/preview", token);

export const runAutoReminders = (token?: string | null) =>
  admin<AutoReminderRun>("auto-reminders/run", token, { method: "POST" });
