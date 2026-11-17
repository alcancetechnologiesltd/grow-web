import { backendHeaders } from "@/lib/backend";
import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "../../../../../../lib/api-auth";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";

/** Proxies the LMS player's lesson progress updates to grow-be. */
export const POST = withAuth(async (request: NextRequest, context: any) => {
  const token = context.token as string;
  const params = await context.params;
  const id = params?.id as string | undefined;
  if (!id) {
    return NextResponse.json({ error: "Missing lesson id" }, { status: 400 });
  }

  try {
    const body = await request.text();
    const res = await fetch(
      `${API_BASE}/api/v1/users-courses/lessons/${encodeURIComponent(id)}/progress`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(await backendHeaders(request)),
          Authorization: `Bearer ${token}`,
        },
        body: body || "{}",
      },
    );
    const text = await res.text();
    return new NextResponse(text, {
      status: res.status,
      headers: {
        "Content-Type": res.headers.get("content-type") || "application/json",
      },
    });
  } catch (err) {
    console.error("Lesson progress proxy error", err);
    return NextResponse.json(
      { error: "Proxy request failed" },
      { status: 502 },
    );
  }
});
