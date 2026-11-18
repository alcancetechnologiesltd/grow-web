import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { backendHeaders } from "@/lib/backend";

const API_BASE = (process.env.API_BASE_URL || "https://grow-api.alcance.ng").replace(/\/$/, "");

/** The signed-in learner's certificates. */
export async function GET(req: Request) {
  const token =
    req.headers.get("authorization") ||
    ((await cookies()).get("accessToken")?.value
      ? `Bearer ${(await cookies()).get("accessToken")!.value}`
      : null);
  if (!token) return NextResponse.json({ message: "Sign in first." }, { status: 401 });
  try {
    const res = await fetch(`${API_BASE}/api/v1/certificates/mine`, {
      headers: { ...(await backendHeaders(req)), Authorization: token },
      cache: "no-store",
    });
    return new NextResponse(await res.text(), {
      status: res.status,
      headers: { "Content-Type": res.headers.get("content-type") || "application/json" },
    });
  } catch {
    return NextResponse.json({ message: "Something went wrong." }, { status: 502 });
  }
}
