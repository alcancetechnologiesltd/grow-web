import { backendHeaders } from "@/lib/backend";
import { signInResponse } from "@/lib/session-cookies";
import { NextResponse } from "next/server";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

/**
 * Sign in with Google: forwards the Google ID token to grow-be, which logs
 * the user in (or creates the account).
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
  const credential = body?.credential;
  if (typeof credential !== "string" || !credential) {
    return NextResponse.json(
      { message: "Missing Google credential" },
      { status: 400 },
    );
  }

  try {
    const res = await fetch(`${API_BASE}/api/v1/auth/google`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(await backendHeaders(req)),
      },
      body: JSON.stringify({ credential }),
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
    console.error("Proxy Google login error", err);
    return NextResponse.json({ error: "Proxy request failed" }, { status: 502 });
  }
}
