import { backendHeaders } from "@/lib/backend";
import {
  ACCESS_COOKIE,
  appendSetCookies,
  clearSessionHeaders,
} from "@/lib/session-cookies";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

/**
 * Sign out: grow-be revokes the account's tokens (access and refresh, on
 * every device), and every copy of the sign-in cookies is cleared, whatever
 * grow-be answers. proxy.ts has already renewed an expired access token, so
 * the revoke works for a session that was idle for a while too.
 */
export async function POST(req: Request) {
  const clear = clearSessionHeaders(req.headers.get("host"));
  const accessToken = (await cookies()).get(ACCESS_COOKIE)?.value;

  if (!API_KEY || !accessToken) {
    return appendSetCookies(
      NextResponse.json({ message: "Logged out" }, { status: 200 }),
      clear,
    );
  }

  try {
    const res = await fetch(`${API_BASE}/api/v1/auth/logout`, {
      method: "POST",
      headers: await backendHeaders(req, {
        Authorization: `Bearer ${accessToken}`,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok && res.status !== 401) {
      console.error(`Logout: grow-be answered ${res.status}`);
    }
  } catch (err) {
    console.error("Proxy logout error", err);
  }
  return appendSetCookies(
    NextResponse.json({ message: "Logged out" }, { status: 200 }),
    clear,
  );
}
