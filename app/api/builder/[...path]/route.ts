import { backendHeaders } from "@/lib/backend";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

/** Routes the course editor may call, as "METHOD path" patterns. */
const ALLOWED: RegExp[] = [
  new RegExp(`^GET admin/courses(/${UUID})?$`),
  /^GET admin\/overview$/,
  /^GET admin\/users$/,
  new RegExp(`^PATCH admin/users/${UUID}/role$`),
  new RegExp(`^POST admin/courses/${UUID}/modules$`),
  new RegExp(`^PUT admin/courses/${UUID}/order$`),
  new RegExp(`^(PATCH|DELETE) admin/modules/${UUID}$`),
  new RegExp(`^POST admin/modules/${UUID}/lessons$`),
  new RegExp(`^(PATCH|DELETE) admin/lessons/${UUID}$`),
  new RegExp(`^PUT admin/lessons/${UUID}/contents$`),
  new RegExp(`^(PUT|DELETE) admin/lessons/${UUID}/quiz$`),
  /^GET admin\/youtube$/,
  /^POST courses$/,
  new RegExp(`^(PATCH|DELETE) courses/${UUID}$`),
];

/**
 * Proxies the admin course editor to grow-be (/api/builder/x → /api/v1/x),
 * adding the API key and the admin's access token. The API enforces roles.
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
  const sub = (path || []).map(encodeURIComponent).join("/");
  if (!ALLOWED.some((re) => re.test(`${req.method} ${sub}`))) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const headers: Record<string, string> = await backendHeaders(req);
  const authHeader = req.headers.get("authorization");
  const cookieToken = (await cookies()).get("accessToken")?.value;
  if (authHeader) headers.Authorization = authHeader;
  else if (cookieToken) headers.Authorization = `Bearer ${cookieToken}`;

  let body: string | undefined;
  if (req.method !== "GET" && req.method !== "DELETE") {
    body = await req.text();
    headers["Content-Type"] = "application/json";
  }
  const query = new URL(req.url).search;

  try {
    const res = await fetch(`${API_BASE}/api/v1/${sub}${query}`, {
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
    console.error("Builder proxy error", err);
    return NextResponse.json(
      { error: "Proxy request failed" },
      { status: 502 },
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
