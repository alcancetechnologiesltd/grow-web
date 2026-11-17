import { backendHeaders } from "@/lib/backend";
import { NextResponse } from "next/server";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

/**
 * Sign in with Google. Forwards the Google ID token to grow-be, which logs the
 * user in (or creates the account) and returns our access token.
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
      headers: { "Content-Type": "application/json", ...(await backendHeaders(req)) },
      body: JSON.stringify({ credential }),
      cache: "no-store",
    });
    const text = await res.text();
    const response = new NextResponse(text, {
      status: res.status,
      headers: {
        "Content-Type": res.headers.get("content-type") || "application/json",
      },
    });
    if (res.ok) {
      let token: string | undefined;
      try {
        token = JSON.parse(text)?.access_token;
      } catch {}
      if (token) {
        response.cookies.set("accessToken", token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 60 * 60 * 24 * 7,
          path: "/",
        });
      }
    }
    return response;
  } catch (err) {
    console.error("Proxy Google login error", err);
    return NextResponse.json({ error: "Proxy request failed" }, { status: 502 });
  }
}
