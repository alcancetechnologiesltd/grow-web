import { backendHeaders } from "@/lib/backend";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

export async function GET(req: Request, context: { params: any }) {
  if (!API_KEY) {
    return NextResponse.json(
      { error: "Server misconfiguration: API_KEY missing" },
      { status: 500 }
    );
  }

  const params = context?.params ? await context.params : undefined;
  const id = params?.id;

  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get("accessToken")?.value;

    const headers: Record<string, string> = {
      ...(await backendHeaders(req)),
    };

    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    const res = await fetch(
      `${API_BASE}/api/v1/courses/${encodeURIComponent(id)}`,
      {
        method: "GET",
        headers,
      }
    );

    const text = await res.text();
    const contentType = res.headers.get("content-type") || "application/json";

    return new NextResponse(text, {
      status: res.status,
      headers: { "Content-Type": contentType },
    });
  } catch (err: any) {
    console.error("Proxy course by id error", err);
    return NextResponse.json(
      { error: "Proxy request failed" },
      { status: 502 }
    );
  }
}
