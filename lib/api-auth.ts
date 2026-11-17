import { backendHeaders } from "./backend";
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: string;
  [key: string]: any;
}

/**
 * Verify the user's access token and return user data
 * This should be called at the beginning of protected API routes
 */
export async function verifyAuth(
  request?: NextRequest
): Promise<{ user: AuthenticatedUser | null; token: string | null }> {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("accessToken")?.value;

    if (!accessToken) {
      return { user: null, token: null };
    }

    if (!API_KEY) {
      console.error("API_KEY is not configured");
      return { user: null, token: null };
    }

    // Verify token by fetching user data
    const response = await fetch(`${API_BASE}/api/v1/users/me`, {
      method: "GET",
      headers: {
        ...(await backendHeaders(request)),
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      return { user: null, token: null };
    }

    // grow-be answers { user: {...} }
    const data = await response.json();
    const user = (data?.user ?? data) as AuthenticatedUser;
    return { user, token: accessToken };
  } catch (error) {
    console.error("Auth verification error:", error);
    return { user: null, token: null };
  }
}

/**
 * Check if user has required role
 */
export function hasRole(
  userRole: string | undefined,
  requiredRoles: string[]
): boolean {
  if (!userRole) return false;
  const normalizedUserRole = userRole.toUpperCase();
  return requiredRoles.some(
    (role) => role.toUpperCase() === normalizedUserRole
  );
}

/**
 * Middleware wrapper for API routes requiring authentication
 */
export function withAuth(
  handler: (
    request: NextRequest,
    context: { user: AuthenticatedUser; token: string }
  ) => Promise<NextResponse> | NextResponse
) {
  return async (request: NextRequest, context?: any) => {
    const { user, token } = await verifyAuth(request);

    if (!user || !token) {
      return NextResponse.json(
        { error: "Unauthorized: Authentication required" },
        { status: 401 }
      );
    }

    return handler(request, { user, token, ...context });
  };
}

/**
 * Middleware wrapper for API routes requiring specific roles
 */
export function withRoles(
  requiredRoles: string[],
  handler: (
    request: NextRequest,
    context: { user: AuthenticatedUser; token: string }
  ) => Promise<NextResponse> | NextResponse
) {
  return async (request: NextRequest, context?: any) => {
    const { user, token } = await verifyAuth(request);

    if (!user || !token) {
      return NextResponse.json(
        { error: "Unauthorized: Authentication required" },
        { status: 401 }
      );
    }

    if (!hasRole(user.role, requiredRoles)) {
      return NextResponse.json(
        {
          error: "Forbidden: Insufficient permissions",
          requiredRoles,
          userRole: user.role,
        },
        { status: 403 }
      );
    }

    return handler(request, { user, token, ...context });
  };
}

/**
 * Utility to create unauthorized response
 */
export function unauthorizedResponse(message: string = "Unauthorized") {
  return NextResponse.json({ error: message }, { status: 401 });
}

/**
 * Utility to create forbidden response
 */
export function forbiddenResponse(
  message: string = "Forbidden: Insufficient permissions"
) {
  return NextResponse.json({ error: message }, { status: 403 });
}
