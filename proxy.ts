import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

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

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow static files and Next.js internals
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.includes("/images/") ||
    pathname.includes("/fonts/") ||
    pathname.match(/\.(ico|png|jpg|jpeg|svg|gif|webp|woff|woff2|ttf|eot)$/)
  ) {
    return NextResponse.next();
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

    // Token exists - allow request to proceed
    return NextResponse.next();
  }

  // Public routes
  return NextResponse.next();
}

// Configure which routes should run the proxy
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
