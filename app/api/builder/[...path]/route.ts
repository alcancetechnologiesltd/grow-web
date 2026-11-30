import { backendHeaders } from "@/lib/backend";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

/** Routes the course editor may call, as "METHOD path" patterns. */
const ALLOWED: RegExp[] = [
  new RegExp(`^GET admin/courses(/${UUID})?$`),
  /^GET admin\/overview$/,
  /^GET admin\/users$/,
  new RegExp(`^PATCH admin/users/${UUID}/role$`),
  new RegExp(`^POST admin/courses/${UUID}/modules$`),
  new RegExp(`^PUT admin/courses/${UUID}/order$`),
  new RegExp(`^(PATCH|DELETE) admin/modules/${UUID}$`),
  new RegExp(`^POST admin/modules/${UUID}/lessons$`),
  new RegExp(`^(PATCH|DELETE) admin/lessons/${UUID}$`),
  new RegExp(`^PUT admin/lessons/${UUID}/contents$`),
  new RegExp(`^(PUT|DELETE) admin/lessons/${UUID}/quiz$`),
  /^GET admin\/youtube$/,
  // Super admin operations: one user, payments, audit log.
  new RegExp(`^(GET|DELETE) admin/users/${UUID}$`),
  new RegExp(`^POST admin/users/${UUID}/(resend-verification|verify-email|password-reset|sign-out|unlock|suspend|unsuspend|courses)$`),
  new RegExp(`^POST admin/users/${UUID}/courses/${UUID}/revoke$`),
  /^GET admin\/(payments|payments-summary|audit)$/,
  /^GET admin\/payments\/[A-Za-z0-9._-]{1,120}$/,
  /^POST admin\/payments\/[A-Za-z0-9._-]{1,120}\/(recheck|refund)$/,
  /^GET admin\/(reviews|certificates)$/,
  new RegExp(`^POST admin/reviews/(project|milestone)/${UUID}/grade$`),
  /^POST admin\/certificates$/,
  new RegExp(`^POST admin/certificates/${UUID}/(revoke|reinstate)$`),
  /^GET admin\/(health|errors|content-health|alerts)$/,
  new RegExp(`^POST admin/errors/${UUID}/resolve$`),
  /^POST admin\/(content-health\/run|alerts\/digest)$/,
  /^PUT admin\/alerts$/,
  /^GET admin\/insights\/(funnel|learning|search)$/,
  new RegExp(`^GET admin/insights/learning/${UUID}$`),
  /^(GET|POST) admin\/coupons$/,
  new RegExp(`^PATCH admin/coupons/${UUID}$`),
  new RegExp(`^GET admin/coupons/${UUID}/redemptions$`),
  /^(GET|PUT) admin\/site$/,
  // Super admin: marketing email (subscribers and campaigns).
  /^GET admin\/email\/(overview|audience|subscribers|subscribers\/export|campaigns|inactive-learners|auto-reminders|auto-reminders\/preview)$/,
  /^PUT admin\/email\/auto-reminders$/,
  /^POST admin\/email\/auto-reminders\/run$/,
  /^POST admin\/email\/(subscribers|subscribers\/add-accounts|campaigns|campaigns\/preview)$/,
  new RegExp(`^POST admin/email/subscribers/${UUID}/unsubscribe$`),
  new RegExp(`^DELETE admin/email/subscribers/${UUID}$`),
  new RegExp(`^(GET|PATCH|DELETE) admin/email/campaigns/${UUID}$`),
  new RegExp(`^POST admin/email/campaigns/${UUID}/(duplicate|test|send|cancel)$`),
  /^POST courses$/,
  new RegExp(`^(PATCH|DELETE) courses/${UUID}$`),
];

/**
 * Proxies the admin course editor to grow-be (/api/builder/x → /api/v1/x),
 * adding the API key and the admin's access token. The API enforces roles.
 */
async function proxy(
  req: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  if (!API_KEY) {
    return NextResponse.json(
      { error: "Server misconfiguration: API_KEY missing" },
      { status: 500 },
    );
  }
  const { path } = await context.params;
  const sub = (path || []).map(encodeURIComponent).join("/");
  if (!ALLOWED.some((re) => re.test(`${req.method} ${sub}`))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const headers: Record<string, string> = await backendHeaders(req);
  const authHeader = req.headers.get("authorization");
  const cookieToken = (await cookies()).get("accessToken")?.value;
  if (authHeader) headers.Authorization = authHeader;
  else if (cookieToken) headers.Authorization = `Bearer ${cookieToken}`;

  let body: string | undefined;
  if (req.method !== "GET" && req.method !== "DELETE") {
    body = await req.text();
    headers["Content-Type"] = "application/json";
  }
  const query = new URL(req.url).search;

  try {
    const res = await fetch(`${API_BASE}/api/v1/${sub}${query}`, {
      method: req.method,
      headers,
      body: body || undefined,
      cache: "no-store",
    });
    const text = await res.text();
    return new NextResponse(text, {
      status: res.status,
      headers: {
        "Content-Type": res.headers.get("content-type") || "application/json",
      },
    });
  } catch (err) {
    console.error("Builder proxy error", err);
    return NextResponse.json(
      { error: "Proxy request failed" },
      { status: 502 },
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
