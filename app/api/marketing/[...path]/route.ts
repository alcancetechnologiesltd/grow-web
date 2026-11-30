import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { backendHeaders } from "@/lib/backend";

/**
 * Marketing email endpoints for browsers and mail apps
 * (/api/marketing/x → grow-be /api/v1/marketing/x).
 *
 * POST /api/marketing/unsubscribe?t=… is also the one-click unsubscribe URL
 * in every campaign's List-Unsubscribe header: Gmail and Apple Mail POST
 * "List-Unsubscribe=One-Click" to it, with the token in the query string.
 * POST /api/marketing/reminders/stop?t=… is the same for course reminders.
 */
const API_BASE = (
  process.env.API_BASE_URL || "https://grow-api.alcance.ng"
).replace(/\/$/, "");

const ALLOWED = new Set([
  "POST subscribe",
  "POST confirm",
  "GET preferences",
  "POST unsubscribe",
  "POST resubscribe",
  "GET me",
  "PUT me",
  "GET reminders",
  "POST reminders/stop",
  "POST reminders/resume",
]);

/** Endpoints a mail app may POST to with the token in the URL. */
const ONE_CLICK = new Set(["unsubscribe", "reminders/stop"]);

async function proxy(
  req: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const sub = (path || []).join("/");
  if (!ALLOWED.has(`${req.method} ${sub}`)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const url = new URL(req.url);
  const headers: Record<string, string> = await backendHeaders(req);

  let body: string | undefined;
  if (req.method !== "GET") {
    const queryToken = url.searchParams.get("t");
    const type = req.headers.get("content-type") || "";
    if (ONE_CLICK.has(sub) && queryToken && !type.includes("json")) {
      // One-click from a mail app (form-encoded body, token in the URL).
      body = JSON.stringify({ token: queryToken });
    } else {
      body = await req.text();
    }
    headers["Content-Type"] = "application/json";
  }
  if (sub === "me") {
    const token =
      req.headers.get("authorization") ||
      ((await cookies()).get("accessToken")?.value
        ? `Bearer ${(await cookies()).get("accessToken")!.value}`
        : null);
    if (!token) {
      return NextResponse.json({ message: "Sign in first." }, { status: 401 });
    }
    headers.Authorization = token;
  }
  const query =
    sub === "preferences" || sub === "reminders"
      ? `?token=${encodeURIComponent(url.searchParams.get("t") ?? "")}`
      : "";

  try {
    const res = await fetch(`${API_BASE}/api/v1/marketing/${sub}${query}`, {
      method: req.method,
      headers,
      body,
      cache: "no-store",
    });
    const text = await res.text();
    return new NextResponse(text, {
      status: res.status,
      headers: {
        "Content-Type": res.headers.get("content-type") || "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("Marketing proxy error", err);
    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 502 },
    );
  }
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
