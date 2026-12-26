import { backendHeaders } from "@/lib/backend";
import { signInResponse } from "@/lib/session-cookies";
import { NextResponse } from "next/server";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

/**
 * Create an account. grow-be normally answers "check your email" without
 * signing in; if it ever signs in, the token is handled the same way.
 * Any token grow-be returns goes into the httpOnly sign-in cookies (see
 * lib/session-cookies.ts) and is removed from the body the page gets.
 */
export async function POST(req: Request) {
  if (!API_KEY) {
    return NextResponse.json(
      { error: "Server misconfiguration: API_KEY missing" },
      { status: 500 },
    );
  }

  const body = await req.json().catch(() => null);

  try {
    const res = await fetch(`${API_BASE}/api/v1/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(await backendHeaders(req)),
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    const text = await res.text();
    return signInResponse(
      res.status,
      text,
      res.headers.get("content-type") || "application/json",
      req.headers.get("host"),
    );
  } catch (err) {
    console.error("Proxy register error", err);
    return NextResponse.json({ error: "Proxy request failed" }, { status: 502 });
  }
}
