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
    (route) => pathname === route || pathname.startsWith(route)
  );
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
          { status: 401 }
        );
      }

      // Redirect to home with return URL
      const loginUrl = new URL("/", request.url);
      loginUrl.searchParams.set("redirect", pathname);

      console.warn(
        `[Proxy] Blocked unauthenticated access to protected route: ${pathname}`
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
