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
    const body = await req.json();
    const { courseId } = body || {};

    // Only free courses are added here; paid ones go through /api/purchases.
    if (!courseId) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      ...(await backendHeaders(req)),
    };

    // Forward the Authorization header, else the access token cookie
    const authHeader = req.headers.get("authorization");
    const cookieToken = (await cookies()).get("accessToken")?.value;
    if (authHeader) headers.Authorization = authHeader;
    else if (cookieToken) headers.Authorization = `Bearer ${cookieToken}`;

    const proxiedUrl = `${API_BASE}/api/v1/enrolments/enrol`;

    const res = await fetch(proxiedUrl, {
      method: "POST",
      headers,
      body: JSON.stringify({ courseId }),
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
