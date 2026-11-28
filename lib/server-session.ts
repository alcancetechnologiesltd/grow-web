import { backendHeaders } from "./backend";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDefaultRouteForRole, hasRouteAccess } from "./rbac";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

export type SessionUser = {
  id: string;
  email?: string | null;
  name?: string | null;
  role: string;
  [key: string]: unknown;
};

export type Session =
  | { status: "signed-in"; user: SessionUser; token: string }
  | { status: "signed-out" }
  | { status: "unavailable" };

/**
 * The signed-in user, checked with grow-be on the server (never trusted from
 * the browser). The role comes from the database, so a promoted or demoted
 * user gets the right area on their next page load.
 */
export async function getSession(): Promise<Session> {
  const token = (await cookies()).get("accessToken")?.value;
  if (!token) return { status: "signed-out" };
  if (!API_KEY) return { status: "unavailable" };
  try {
    const res = await fetch(`${API_BASE}/api/v1/users/me`, {
      headers: await backendHeaders(undefined, { Authorization: `Bearer ${token}` }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (res.status === 401 || res.status === 403 || res.status === 404) {
      return { status: "signed-out" };
    }
    if (!res.ok) return { status: "unavailable" };
    const data = (await res.json()) as { user?: SessionUser } & SessionUser;
    const user = data.user ?? data;
    if (!user?.role) return { status: "unavailable" };
    return { status: "signed-in", user, token };
  } catch {
    return { status: "unavailable" };
  }
}

/**
 * Server-side gate for a dashboard area (/member-area, /admin-area, ...).
 * Signed out → sign in, then back here. Wrong role → the user's own area.
 * Returns the verified user.
 */
export async function requireArea(area: string): Promise<SessionUser | null> {
  const session = await getSession();
  if (session.status === "signed-out") {
    const hadToken = !!(await cookies()).get("accessToken")?.value;
    redirect(
      `/auth/login?redirect=${encodeURIComponent(area)}${hadToken ? "&session=expired" : ""}`,
    );
  }
  if (session.status === "unavailable") return null; // client guard + API still protect
  if (!hasRouteAccess(session.user.role, area)) {
    redirect(getDefaultRouteForRole(session.user.role));
  }
  return session.user;
}
