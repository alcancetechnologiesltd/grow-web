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

  try {
    const body = await req.json();
    const { courseId, email, callbackUrl } = body || {};

    if (!courseId || !email || !callbackUrl) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      "X-API-Key": API_KEY,
    };

    // Forward any Authorization header provided by the client (Bearer token)
    const authHeader = req.headers.get("authorization");
    if (authHeader) headers.Authorization = authHeader;

    const proxiedUrl = `${API_BASE}/api/v1/enrolments/enrol`;
    console.debug("Proxying enrolment to:", proxiedUrl);

    const res = await fetch(proxiedUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({ courseId, email, callbackUrl }),
    });

    const text = await res.text();
    const contentType = res.headers.get("content-type") || "application/json";

    return new NextResponse(text, {
      status: res.status,
      headers: { "Content-Type": contentType },
    });
  } catch (err: any) {
    console.error("Proxy enrolment error", err);
    return NextResponse.json(
      { error: "Proxy request failed" },
      { status: 502 }
    );
  }
}
