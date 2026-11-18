import { NextResponse } from "next/server";
import { backendHeaders } from "@/lib/backend";

const API_BASE = (process.env.API_BASE_URL || "https://grow-api.alcance.ng").replace(/\/$/, "");

/** Anonymous search log (term + result count) for the super admin's search insights. */
export async function POST(req: Request) {
  const body = await req.text();
  try {
    const res = await fetch(`${API_BASE}/api/v1/search/log`, {
      method: "POST",
      headers: { ...(await backendHeaders(req)), "Content-Type": "application/json" },
      body,
      cache: "no-store",
    });
    return new NextResponse(null, { status: res.ok ? 204 : res.status });
  } catch {
    return new NextResponse(null, { status: 204 }); // never bother the visitor
  }
}
