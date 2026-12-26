import { backendHeaders } from "./lib/backend";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getDefaultRouteForRole, hasRouteAccess } from "./lib/rbac";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

/** Dashboard areas whose role is checked here, before anything renders. */
const AREAS = ["/member-area", "/tutor-area", "/admin-area", "/su-area"];

/**
 * The signed-in user's role from grow-be: a string, "invalid" when the token
 * is rejected, or null when it can't be checked right now (the area layout
 * and the API still check).
 */
async function roleFor(
  request: NextRequest,
  token: string,
): Promise<string | "invalid" | null> {
  if (!API_KEY) return null;
  try {
    const res = await fetch(`${API_BASE}/api/v1/users/me`, {
      headers: await backendHeaders(request, {
        Authorization: `Bearer ${token}`,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (res.status === 401 || res.status === 404) return "invalid";
    if (!res.ok) return null;
    const data = (await res.json()) as {
      user?: { role?: string };
      role?: string;
    };
    return data.user?.role ?? data.role ?? null;
  } catch {
    return null;
  }
}

// ─── Maintenance mode (Super admin › Site banner & maintenance) ─────────────

type SiteStatus = {
  maintenance: { message: string; endsAt: string | null } | null;
};

/**
 * What grow-be says about the site. `reachable` is false only when grow-be
 * can't serve requests at all (down, unreachable, or its database is down);
 * then every visitor gets the maintenance page.
 */
type SiteState = { status: SiteStatus | null; reachable: boolean };

const UP_TTL_MS = 30_000; // how long a good answer is trusted
const DOWN_TTL_MS = 10_000; // recheck sooner while down, so the site comes back fast

let siteState: { value: SiteState; at: number } = {
  value: { status: null, reachable: true },
  at: 0,
};
let siteStateCheck: Promise<SiteState> | null = null;

/** grow-be's public health check: 200 only when it and its database answer. */
async function backendHealthy(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/health`, {
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

async function checkSiteState(): Promise<SiteState> {
  try {
    const res = await fetch(`${API_BASE}/api/v1/site/status`, {
      headers: API_KEY ? { "X-API-Key": API_KEY } : {},
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (res.ok)
      return { status: (await res.json()) as SiteStatus, reachable: true };
  } catch {
    /* confirmed below */
  }
  // One failed request is not an outage: only call grow-be down when the
  // health check fails too. Otherwise keep the site open (never lock it out
  // over a bug in the status endpoint).
  return { status: null, reachable: await backendHealthy() };
}

/** The site state, cached; concurrent requests share one check. */
async function getSiteState(): Promise<SiteState> {
  const ttl = siteState.value.reachable ? UP_TTL_MS : DOWN_TTL_MS;
  if (Date.now() - siteState.at < ttl) return siteState.value;
  siteStateCheck ??= checkSiteState()
    .then((value) => {
      siteState = { value, at: Date.now() };
      if (!value.reachable)
        console.error(
          `[Proxy] grow-be unreachable at ${API_BASE}: showing the maintenance page`,
        );
      return value;
    })
    .finally(() => {
      siteStateCheck = null;
    });
  return siteStateCheck;
}

/** Served even while grow-be is unreachable. */
const OUTAGE_OPEN = ["/maintenance", "/robots.txt", "/manifest.json", "/sw.js"];

const OUTAGE_MESSAGE =
  "Grow is down for maintenance and will be back shortly. Your courses and progress are safe.";

function maintenanceResponse(
  request: NextRequest,
  message: string,
  retryAfter: number,
  outage: boolean,
): NextResponse {
  const headers = {
    "Retry-After": String(retryAfter),
    "Cache-Control": "no-store",
  };
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ message }, { status: 503, headers });
  }
  const url = request.nextUrl.clone();
  url.pathname = "/maintenance";
  url.search = outage ? "?reason=unavailable" : "";
  return NextResponse.rewrite(url, { status: 503, headers });
}

/** Still open during maintenance, so admins can sign in and switch it off. */
const MAINTENANCE_OPEN = [
  "/maintenance",
  "/auth",
  "/su-area",
  "/admin-area",
  "/api/auth",
  "/api/builder",
  "/api/users/me",
  "/api/site-status",
  "/robots.txt",
  "/manifest.json",
  "/sw.js",
];

/**
 * Next.js Proxy for server-side route protection
 * This replaces the deprecated middleware.ts convention.
 */

// Define protected route patterns
const PROTECTED_ROUTES = [
  "/dashboard",
  "/member-area",
  "/tutor-area",
  "/admin-area",
  "/su-area",
  "/courses/checkout",
  "/api/admin",
  "/api/tutor",
  "/api/builder",
  "/api/uploads",
];

// Everything not listed in PROTECTED_ROUTES is public.

/** Matches a route and its sub-paths on whole segments ("/a" ≠ "/ab"). */
function matchesRoute(pathname: string, route: string): boolean {
  if (route === "/") return pathname === "/";
  return pathname === route || pathname.startsWith(`${route}/`);
}

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some((route) => matchesRoute(pathname, route));
}

const HUB_URL = (
  process.env.NEXT_PUBLIC_HUB_URL || "https://grow.alcance.ng"
).replace(/\/$/, "");

/** Where learning lives. The hub's own /lms paths redirect here. */
const LMS_ORIGIN = (() => {
  const configured = process.env.NEXT_PUBLIC_LMS_URL || "";
  return /^https?:\/\//.test(configured)
    ? new URL(configured).origin
    : "https://lms.alcance.ng";
})();

function hostOf(request: NextRequest): string {
  return (request.headers.get("host") || "").toLowerCase();
}

function isLmsHost(request: NextRequest): boolean {
  return hostOf(request).startsWith("lms.");
}

/** The live hub (grow.alcance.ng), not localhost or a preview. */
function isProductionHub(request: NextRequest): boolean {
  const host = hostOf(request).split(":")[0];
  return !host.startsWith("lms.") && /(^|\.)alcance\.ng$/.test(host);
}

/**
 * lms.alcance.ng is served by this same app: its pages live under /lms and
 * the host's paths map onto them (lms.alcance.ng/courses/x → /lms/courses/x).
 * /api/* is shared. On the live hub, /lms/x permanently redirects to
 * lms.alcance.ng/x, so learning only ever happens on the LMS domain (local
 * development keeps using /lms). Learning needs a login; without one, send
 * the user to sign in on the hub, which returns them here afterwards.
 */
const LMS_HOME_ALIASES = new Set([
  "/courses",
  "/dashboard",
  "/my-learning",
  "/learning",
  "/home",
]);

function handleLms(request: NextRequest): NextResponse | null {
  const { pathname, search } = request.nextUrl;
  const onLmsHost = isLmsHost(request);

  if (
    !onLmsHost &&
    (pathname === "/lms" || pathname.startsWith("/lms/")) &&
    isProductionHub(request)
  ) {
    const rest = pathname.slice("/lms".length) || "/";
    return NextResponse.redirect(`${LMS_ORIGIN}${rest}${search}`, 308);
  }
  // lms.alcance.ng/lms/x → lms.alcance.ng/x (one clean URL per page)
  if (onLmsHost && (pathname === "/lms" || pathname.startsWith("/lms/"))) {
    const rest = pathname.slice("/lms".length) || "/";
    // Built from the Host header: behind nginx the request URL is localhost.
    return NextResponse.redirect(
      `https://${request.headers.get("host")}${rest}${search}`,
      308,
    );
  }

  // Hub paths people (and old links) use on the learning site, which has no
  // such pages: send them to the LMS home rather than a 404.
  if (onLmsHost && LMS_HOME_ALIASES.has(pathname.toLowerCase())) {
    return NextResponse.redirect(
      `https://${request.headers.get("host")}/`,
      307,
    );
  }

  const isLmsPage = onLmsHost
    ? !pathname.startsWith("/api/")
    : pathname === "/lms" || pathname.startsWith("/lms/");
  if (!isLmsPage) return null;

  if (!request.cookies.get("accessToken")) {
    const back = onLmsHost
      ? `https://${request.headers.get("host")}${pathname}${search}`
      : `${pathname}${search}`;
    const login = new URL(`${HUB_URL}/auth/login`);
    login.searchParams.set("redirect", back);
    return NextResponse.redirect(
      onLmsHost
        ? login
        : new URL(
            `/auth/login?redirect=${encodeURIComponent(back)}`,
            request.url,
          ),
    );
  }

  if (onLmsHost) {
    const url = request.nextUrl.clone();
    url.pathname = pathname === "/" ? "/lms" : `/lms${pathname}`;
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

/**
 * Pages search engines should never index: anything behind a login, checkout,
 * sign-in itself, and the whole learning site. Sent as an X-Robots-Tag header
 * so it also covers client-rendered pages and redirects.
 */
const NOINDEX_PREFIXES = [
  "/api",
  "/auth",
  "/dashboard",
  "/member-area",
  "/tutor-area",
  "/admin-area",
  "/su-area",
  "/courses/checkout",
  "/checkout",
  "/lms",
  "/unauthorized",
  "/unsubscribe",
  "/reminders",
  "/subscribe",
  "/certificates",
  "/maintenance",
  "/offline",
];

/**
 * Vercel preview and project URLs (*.vercel.app) copy the live site; only
 * grow.alcance.ng should be in search results.
 */
function isPreviewHost(request: NextRequest): boolean {
  const host = (request.headers.get("host") || "").toLowerCase().split(":")[0];
  return host.endsWith(".vercel.app");
}

const LMS_ROBOTS_TXT = "User-agent: *\nDisallow: /\n";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  // The learning site is private: nothing on it is for search engines.
  if (isLmsHost(request) && pathname === "/robots.txt") {
    return new NextResponse(LMS_ROBOTS_TXT, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Cache-Control": "public, max-age=3600",
      },
    });
  }
  const res = await route(request);
  if (
    isLmsHost(request) ||
    isPreviewHost(request) ||
    NOINDEX_PREFIXES.some((p) => matchesRoute(pathname, p))
  ) {
    res.headers.set("X-Robots-Tag", "noindex, nofollow");
  }
  return res;
}

async function route(request: NextRequest): Promise<NextResponse> {
  const { pathname } = request.nextUrl;

  // Allow static files and Next.js internals
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.includes("/images/") ||
    pathname.includes("/fonts/") ||
    pathname.match(/\.(ico|png|jpg|jpeg|svg|gif|webp|woff|woff2|ttf|eot)$/) ||
    // PWA files live at the root on both hosts (the lms host maps every
    // other path onto /lms, where these don't exist).
    pathname === "/manifest.json" ||
    pathname === "/sw.js" ||
    // The offline page is precached by the service worker on both hosts.
    pathname === "/offline" ||
    /^\/(workbox|fallback)-[\w-]+\.js$/.test(pathname)
  ) {
    return NextResponse.next();
  }

  const { status, reachable } = await getSiteState();

  // grow-be unreachable: nothing works without it, so everyone (admins
  // included: they can't sign in either) sees the maintenance page.
  if (!reachable && !OUTAGE_OPEN.some((p) => matchesRoute(pathname, p))) {
    return maintenanceResponse(request, OUTAGE_MESSAGE, 120, true);
  }

  // Maintenance mode: everyone but admins sees the maintenance page.
  if (
    status?.maintenance &&
    !MAINTENANCE_OPEN.some((p) => matchesRoute(pathname, p))
  ) {
    const token = request.cookies.get("accessToken")?.value;
    const role = token ? await roleFor(request, token) : null;
    if (role !== "SUPERADMIN" && role !== "ADMIN") {
      return maintenanceResponse(
        request,
        status.maintenance.message ||
          "Grow is down for maintenance. Please try again soon.",
        600,
        false,
      );
    }
  }

  // Learning site (lms.alcance.ng, or /lms on the hub)
  const lms = handleLms(request);
  if (lms) return lms;

  // Protected routes are checked first: a public prefix such as "/courses"
  // must not open "/courses/checkout". ("/" used to match every path, so no
  // route was ever protected here.)
  if (isProtectedRoute(pathname)) {
    // Check for authentication token
    const accessToken = request.cookies.get("accessToken");

    if (!accessToken) {
      // No token - redirect to login for UI routes, return 401 for API routes
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { error: "Unauthorized: Authentication required" },
          { status: 401 },
        );
      }

      // Send to sign in, then back to where they were going
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set(
        "redirect",
        `${pathname}${request.nextUrl.search}`,
      );

      console.warn(
        `[Proxy] Blocked unauthenticated access to protected route: ${pathname}`,
      );

      return NextResponse.redirect(loginUrl);
    }

    // /dashboard only picks the user's area: do it here in one step, and
    // end a dead session here, so sign-in and the dashboard can never send
    // someone back and forth.
    if (matchesRoute(pathname, "/dashboard")) {
      const role = await roleFor(request, accessToken.value);
      if (role === "invalid") return endSession(request, null);
      if (role) {
        return NextResponse.redirect(
          new URL(getDefaultRouteForRole(role), request.url),
        );
      }
      return NextResponse.next(); // grow-be unreachable: the page decides
    }

    // Dashboard areas: check the token and role with grow-be now, so a bad
    // session gets a real redirect before any of the page is rendered.
    const area = AREAS.find((a) => matchesRoute(pathname, a));
    if (area) {
      const role = await roleFor(request, accessToken.value);
      if (role === "invalid") {
        return endSession(request, `${pathname}${request.nextUrl.search}`);
      }
      if (role && !hasRouteAccess(role, pathname)) {
        return NextResponse.redirect(
          new URL(getDefaultRouteForRole(role), request.url),
        );
      }
    }

    // Token exists - allow request to proceed
    return NextResponse.next();
  }

  // Public routes
  return NextResponse.next();
}

/**
 * The token was expired or revoked: clear both copies of the cookie (the
 * host-only one the sign-in route sets, which the browser can't remove, and
 * the shared .alcance.ng one) and go to sign in, marked ?session=expired so
 * the browser drops its stored copy too. `back` is where to return after.
 */
function endSession(request: NextRequest, back: string | null): NextResponse {
  const loginUrl = new URL("/auth/login", request.url);
  if (back) loginUrl.searchParams.set("redirect", back);
  loginUrl.searchParams.set("session", "expired");
  const res = NextResponse.redirect(loginUrl);
  // Next keeps one cookie per name, so a second cookies.set() would replace
  // the first: clear the host-only one through the API and add the shared
  // .alcance.ng one as its own header.
  res.cookies.set("accessToken", "", { path: "/", maxAge: 0 });
  res.headers.append(
    "Set-Cookie",
    "accessToken=; Path=/; Max-Age=0; Domain=.alcance.ng; SameSite=Lax; Secure",
  );
  return res;
}

// Configure which routes should run the proxy
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
