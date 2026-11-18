import { NextResponse } from "next/server";
import { apiKeyHeaders } from "@/lib/backend";

const API_BASE = (process.env.API_BASE_URL || "https://grow-api.alcance.ng").replace(/\/$/, "");

/** The site banner and maintenance state, cached for a minute. */
export async function GET() {
  try {
    const res = await fetch(`${API_BASE}/api/v1/site/status`, { headers: apiKeyHeaders(), next: { revalidate: 60 } });
    if (!res.ok) throw new Error(String(res.status));
    return NextResponse.json(await res.json(), { headers: { "Cache-Control": "public, max-age=30, s-maxage=60" } });
  } catch {
    return NextResponse.json({ banner: null, maintenance: null });
  }
}
