import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Next.js Proxy for server-side route protection
 * This replaces the deprecated middleware.ts convention.
 */

// Define protected route patterns
const PROTECTED_ROUTES = [
  "/member-area",
  "/tutor-area",
  "/admin-area",
  "/su-area",
  "/courses/checkout",
  "/api/admin",
  "/api/tutor",
];

// Define public routes that don't require authentication
const PUBLIC_ROUTES = [
  "/",
  "/auth/login",
  "/auth/signup",
  "/auth/forgot-password",
  "/auth/verify-email",
  "/unauthorized",
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/logout",
  "/api/auth/forgot-password",
  "/api/auth/reset-password",
  "/api/auth/verify-otp",
  "/courses",
];

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some((route) => pathname.startsWith(route));
}

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(route),
  );
}

const HUB_URL = (
  process.env.NEXT_PUBLIC_HUB_URL || "https://grow.alcance.ng"
).replace(/\/$/, "");

function isLmsHost(request: NextRequest): boolean {
  const host = (request.headers.get("host") || "").toLowerCase();
  return host.startsWith("lms.");
}

/**
 * lms.alcance.ng is served by this same app: its pages live under /lms and
 * the host's paths map onto them (lms.alcance.ng/courses/x → /lms/courses/x).
 * /api/* is shared. Learning needs a login; without one, send the user to sign
 * in on the hub, which returns them here afterwards.
 */
function handleLms(request: NextRequest): NextResponse | null {
  const { pathname, search } = request.nextUrl;
  const onLmsHost = isLmsHost(request);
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

  if (onLmsHost && !pathname.startsWith("/lms")) {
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

  // Allow public routes
  if (isPublicRoute(pathname)) {
    return NextResponse.next();
  }

  // Check if route is protected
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

      // Redirect to home with return URL
      const loginUrl = new URL("/", request.url);
      loginUrl.searchParams.set("redirect", pathname);

      console.warn(
        `[Proxy] Blocked unauthenticated access to protected route: ${pathname}`,
      );

      return NextResponse.redirect(loginUrl);
    }

    // Token exists - allow request to proceed
    return NextResponse.next();
  }

  // Allow all other routes
  return NextResponse.next();
}

// Configure which routes should run the proxy
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
