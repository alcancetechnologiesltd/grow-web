/**
 * Live data for the staff dashboards (via /api/builder → grow-be /admin/*).
 * grow-be checks every call's role; tutors get only their own courses.
 */

export type DayPoint = {
  day: string; // YYYY-MM-DD
  signups: number;
  sales: number;
  revenueNgn: number;
  lessonsCompleted: number;
};

export type CourseStat = {
  id: string;
  title: string;
  published: boolean;
  tutorName: string | null;
  priceUsd: number | null;
  listPriceUsd: number | null;
  learners: number;
  completed: number;
  avgProgress: number;
  sales: number;
  revenueNgn: number;
};

export type Activity = {
  type: "signup" | "purchase" | "enrolment";
  text: string;
  at: string;
};

type BaseTotals = {
  courses: number;
  publishedCourses: number;
  enrolments: number;
  completions: number;
  activeLearners7d: number;
  lessonsCompleted7d: number;
  courseSales: number;
  courseRevenueNgn: number;
};

export type Overview =
  | {
      scope: "platform";
      totals: BaseTotals & {
        users: number;
        newUsers30d: number;
        usersByRole: Record<string, number>;
        revenueNgn: number;
        payments: number;
        revenue30dNgn: number;
        payments30d: number;
      };
      courses: CourseStat[];
      series: DayPoint[];
      activity: Activity[];
    }
  | {
      scope: "tutor";
      totals: BaseTotals;
      courses: CourseStat[];
      series: DayPoint[];
      activity: Activity[];
    };

export type AdminUser = {
  id: string;
  name: string | null;
  email: string | null;
  emailVerified: boolean;
  role: string;
  courses: number;
  joinedAt: string;
};

export type UserPage = {
  items: AdminUser[];
  total: number;
  page: number;
  limit: number;
};

async function call<T>(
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
    const msg = Array.isArray(data?.message)
      ? data.message.join(", ")
      : data?.message || data?.error;
    throw new Error(msg || `Request failed (${res.status})`);
  }
  return data as T;
}

export const fetchOverview = (token?: string | null, days = 14) =>
  call<Overview>(`admin/overview?days=${days}`, token);

export const fetchUsers = (
  token: string | null | undefined,
  q: { search?: string; role?: string; page?: number; limit?: number },
) => {
  const params = new URLSearchParams();
  if (q.search) params.set("search", q.search);
  if (q.role) params.set("role", q.role);
  params.set("page", String(q.page ?? 1));
  params.set("limit", String(q.limit ?? 25));
  return call<UserPage>(`admin/users?${params}`, token);
};

export const setUserRole = (
  token: string | null | undefined,
  userId: string,
  role: string,
) =>
  call<{ id: string; role: string }>(`admin/users/${userId}/role`, token, {
    method: "PATCH",
    body: { role },
  });

export const formatNaira = (n: number) =>
  `₦${Math.round(n).toLocaleString("en-NG")}`;

/** "3 min ago", "5 h ago", "2 d ago" or a date. */
export function timeAgo(iso: string): string {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 30 * 86400) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
