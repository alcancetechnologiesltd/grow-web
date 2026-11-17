import { backendHeaders } from "@/lib/backend";
import { NextResponse } from "next/server";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

export async function POST(req: Request) {
  if (!API_KEY) {
    return NextResponse.json(
      { error: "Server misconfiguration: API_KEY missing" },
      { status: 500 }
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
    });

    const text = await res.text();
    let jsonResponse;

    try {
      jsonResponse = JSON.parse(text);
    } catch {
      jsonResponse = null;
    }

    const contentType = res.headers.get("content-type") || "application/json";

    // If registration was successful and returned a token, set the cookie
    if (res.ok && jsonResponse) {
      const token =
        jsonResponse?.access_token ||
        jsonResponse?.accessToken ||
        jsonResponse?.token;

      if (token) {
        const response = new NextResponse(text, {
          status: res.status,
          headers: { "Content-Type": contentType },
        });

        // Set HTTP-only cookie with the access token
        response.cookies.set("accessToken", token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 60 * 60 * 24 * 7, // 7 days
          path: "/",
        });

        return response;
      }
    }

    return new NextResponse(text, {
      status: res.status,
      headers: { "Content-Type": contentType },
    });
  } catch (err: any) {
    console.error("Proxy register error", err);
    return NextResponse.json(
      { error: "Proxy request failed" },
      { status: 502 }
    );
  }
}
