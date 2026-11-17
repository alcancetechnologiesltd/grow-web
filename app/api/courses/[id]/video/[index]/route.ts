import { backendHeaders } from "@/lib/backend";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

const API_BASE =
  process.env.API_BASE_URL ||
  process.env.API_URL ||
  "https://grow-api.alcance.ng";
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
  const indexRaw = params?.index;
  const index = Number(indexRaw);

  if (!id || Number.isNaN(index)) {
    return NextResponse.json({ error: "Missing id or index" }, { status: 400 });
  }

  try {
    const headers: Record<string, string> = await backendHeaders(req);
    // Forward the viewer's login so the API can sign protected media for
    // enrolled users (it returns no URL for protected media otherwise).
    const accessToken = (await cookies()).get("accessToken")?.value;
    if (accessToken) headers.Authorization = `Bearer ${accessToken}`;

    // Fetch course server-side to obtain the mediaUrl securely
    const courseRes = await fetch(
      `${API_BASE}/api/v1/courses/${encodeURIComponent(id)}`,
      {
        method: "GET",
        headers,
      }
    );

    if (!courseRes.ok) {
      return NextResponse.json(
        { error: "Failed to fetch course" },
        { status: courseRes.status }
      );
    }

    const course = await courseRes.json();
    const contents = course?.contents || [];
    const content = contents[index];

    if (!content || !content.mediaUrl) {
      return NextResponse.json(
        { error: "Content or media not found" },
        { status: 404 }
      );
    }

    const mediaUrl = content.mediaUrl;

    // Fetch the video and stream it back
    const mediaRes = await fetch(mediaUrl, { method: "GET" });
    if (!mediaRes.ok) {
      return NextResponse.json(
        { error: "Failed to fetch video" },
        { status: mediaRes.status }
      );
    }

    const contentType = mediaRes.headers.get("content-type") || "video/mp4";
    const buffer = await mediaRes.arrayBuffer();

    return new NextResponse(Buffer.from(buffer), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (err: any) {
    console.error("Video proxy error", err);
    return NextResponse.json(
      { error: "Proxy request failed" },
      { status: 502 }
    );
  }
}
