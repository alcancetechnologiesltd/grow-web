import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

/** Membership endpoints the browser may reach through this proxy. */
const ALLOWED = new Set([
  "GET pricing",
  "GET me",
  "POST checkout",
  "POST verify",
  "POST cancel",
  "POST resume",
  "GET settings",
  "PATCH settings",
]);

/**
 * Proxies /api/membership/* to grow-be's /api/v1/membership/*, adding the API
 * key and the user's access token (Authorization header, else the cookie).
 */
async function proxy(
  req: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  if (!API_KEY) {
    return NextResponse.json(
      { error: "Server misconfiguration: API_KEY missing" },
      { status: 500 },
    );
  }
  const { path } = await context.params;
  const sub = (path || []).join("/");
  if (!ALLOWED.has(`${req.method} ${sub}`)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const headers: Record<string, string> = { "X-API-Key": API_KEY };
  const authHeader = req.headers.get("authorization");
  const cookieToken = (await cookies()).get("accessToken")?.value;
  if (authHeader) headers.Authorization = authHeader;
  else if (cookieToken) headers.Authorization = `Bearer ${cookieToken}`;

  let body: string | undefined;
  if (req.method !== "GET") {
    body = await req.text();
    headers["Content-Type"] = "application/json";
  }

  try {
    const res = await fetch(`${API_BASE}/api/v1/membership/${sub}`, {
      method: req.method,
      headers,
      body: body || undefined,
      cache: "no-store",
    });
    const text = await res.text();
    return new NextResponse(text, {
      status: res.status,
      headers: {
        "Content-Type": res.headers.get("content-type") || "application/json",
      },
    });
  } catch (err) {
    console.error("Membership proxy error", err);
    return NextResponse.json(
      { error: "Proxy request failed" },
      { status: 502 },
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
