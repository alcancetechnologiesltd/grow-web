import { backendHeaders } from "@/lib/backend";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

/**
 * Proxies POST /api/v1/uploads/signature, adding the API key and the user's
 * access token. Returns signed params for a browser-direct Cloudinary upload.
 */
export async function POST(req: Request) {
  if (!API_KEY) {
    return NextResponse.json(
      { error: "Server misconfiguration: API_KEY missing" },
      { status: 500 },
    );
  }

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  if (!accessToken) {
    return NextResponse.json(
      { error: "Unauthorized: No access token" },
      { status: 401 },
    );
  }

  try {
    const body = await req.text();
    const res = await fetch(`${API_BASE}/api/v1/uploads/signature`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(await backendHeaders(req)),
        Authorization: `Bearer ${accessToken}`,
      },
      body,
    });

    const text = await res.text();
    return new NextResponse(text, {
      status: res.status,
      headers: {
        "Content-Type": res.headers.get("content-type") || "application/json",
      },
    });
  } catch (err) {
    console.error("Proxy upload signature error", err);
    return NextResponse.json(
      { error: "Proxy request failed" },
      { status: 502 },
    );
  }
}
