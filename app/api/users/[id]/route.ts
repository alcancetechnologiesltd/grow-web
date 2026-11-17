import { backendHeaders } from "@/lib/backend";
import { NextResponse, type NextRequest } from "next/server";

const API_BASE = process.env.API_BASE_URL || "https://grow-api.alcance.ng";
const API_KEY = process.env.API_KEY;

export async function GET(req: NextRequest, context: { params: any }) {
  if (!API_KEY) {
    return NextResponse.json(
      { error: "Server misconfiguration: API_KEY missing" },
      { status: 500 }
    );
  }

  const resolvedParams = await (context?.params ?? {});
  const { id } = resolvedParams ?? {};

  if (!id) {
    return NextResponse.json({ error: "Missing user id" }, { status: 400 });
  }

  try {
    const res = await fetch(`${API_BASE}/api/v1/users/${id}`, {
      method: "GET",
      headers: {
        ...(await backendHeaders(req)),
      },
    });

    const text = await res.text();
    const contentType = res.headers.get("content-type") || "application/json";

    return new NextResponse(text, {
      status: res.status,
      headers: { "Content-Type": contentType },
    });
  } catch (err: any) {
    console.error("Proxy get user by ID error", err);
    return NextResponse.json(
      { error: "Proxy request failed" },
      { status: 502 }
    );
  }
}
