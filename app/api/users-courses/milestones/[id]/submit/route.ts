import { NextRequest, NextResponse } from "next/server";
import { withAuth } from "../../../../../../lib/api-auth";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";

export const POST = withAuth(async (request: NextRequest, context: any) => {
  try {
    const { params, token } = context as {
      params?: { id?: string };
      token: string;
    };
    const id = params?.id;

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
          "X-API-Key": process.env.API_KEY || "",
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
