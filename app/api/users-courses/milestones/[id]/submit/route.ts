import { backendHeaders } from "@/lib/backend";
import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "../../../../../../lib/api-auth";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";

export const POST = withAuth(async (request: NextRequest, context: any) => {
  try {
    // Unwrap possible Promise in context.params and extract token
    const token = (context as any).token as string;
    const params = await (context as any).params;
    const id = params?.id as string | undefined;

    if (!id) {
      return NextResponse.json(
        { error: "Missing milestone id" },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);

    const res = await fetch(
      `${API_BASE}/api/v1/users-courses/milestones/${encodeURIComponent(
        id
      )}/submit`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(await backendHeaders(request)),
          Authorization: `Bearer ${token}`,
        },
        body: body ? JSON.stringify(body) : undefined,
      }
    );

    const data = await res.json().catch(() => null);
    return NextResponse.json(data, { status: res.status });
  } catch (err) {
    console.error("Milestone submit proxy error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
});
