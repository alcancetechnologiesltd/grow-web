import { NextResponse } from "next/server";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

export async function GET(req: Request) {
  if (!API_KEY) {
    return NextResponse.json(
      { error: "Server misconfiguration: API_KEY missing" },
      { status: 500 }
    );
  }

  try {
    const headers: Record<string, string> = {
      "X-API-Key": API_KEY,
    };

    // Forward any Authorization header provided by the client (Bearer token)
    const authHeader = req.headers.get("authorization");
    if (authHeader) headers.Authorization = authHeader;

    // Preserve query string
    const url = new URL(req.url);
    const qs = url.search ? `?${url.searchParams.toString()}` : "";

    const proxiedUrl = `${API_BASE}/api/v1/enrolments/my-enrolments${qs}`;

    const res = await fetch(proxiedUrl, {
      method: "GET",
      headers,
    });

    const text = await res.text();
    const contentType = res.headers.get("content-type") || "application/json";

    return new NextResponse(text, {
      status: res.status,
      headers: { "Content-Type": contentType },
    });
  } catch (err: any) {
    console.error("Proxy my-enrolments error", err);
    return NextResponse.json(
      { error: "Proxy request failed" },
      { status: 502 }
    );
  }
}
