import { backendHeaders } from "@/lib/backend";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

export async function GET(req: Request) {
  if (!API_KEY) {
    return NextResponse.json(
      { error: "Server misconfiguration: API_KEY missing" },
      { status: 500 }
    );
  }

  const url = new URL(req.url);
  const query = url.searchParams.toString();

  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("accessToken")?.value;

    const headers: Record<string, string> = {
      ...(await backendHeaders(req)),
    };

    // Prefer Authorization header sent by the client (e.g. from `fetch` with
    // `Authorization: Bearer <token>`). Fall back to cookie-stored token.
    const clientAuth = req.headers.get("authorization");
    if (clientAuth) {
      headers.Authorization = clientAuth;
    } else if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    const res = await fetch(
      `${API_BASE}/api/v1/courses${query ? `?${query}` : ""}`,
      {
        method: "GET",
        headers,
      }
    );

    const text = await res.text();
    const contentType = res.headers.get("content-type") || "application/json";

    return new NextResponse(text, {
      status: res.status,
      headers: { "Content-Type": contentType },
    });
  } catch (err: any) {
    console.error("Proxy courses list error", err);
    return NextResponse.json(
      { error: "Proxy request failed" },
      { status: 502 }
    );
  }
}
