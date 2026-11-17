import { backendHeaders } from "@/lib/backend";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

export async function POST(req: Request) {
  if (!API_KEY) {
    return NextResponse.json(
      { error: "Server misconfiguration: API_KEY missing" },
      { status: 500 }
    );
  }

  try {
    const headers: Record<string, string> = {
      ...(await backendHeaders(req)),
    };

    // Get token from cookie for the logout request
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("accessToken")?.value;
    if (accessToken) {
      headers["Authorization"] = `Bearer ${accessToken}`;
    }

    const res = await fetch(`${API_BASE}/api/v1/auth/logout`, {
      method: "POST",
      headers,
    });

    const text = await res.text();
    const contentType = res.headers.get("content-type") || "application/json";

    // Clear the access token cookie regardless of API response
    const response = new NextResponse(text, {
      status: res.status,
      headers: { "Content-Type": contentType },
    });

    response.cookies.set("accessToken", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 0, // Expire immediately
      path: "/",
    });

    return response;
  } catch (err: any) {
    console.error("Proxy logout error", err);
    return NextResponse.json(
      { error: "Proxy request failed" },
      { status: 502 }
    );
  }
}
