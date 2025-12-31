import { readFile } from "fs/promises";
import path from "path";

export async function GET() {
  const manifestPath = path.join(process.cwd(), "public", "manifest.json");
  try {
    const body = await readFile(manifestPath, "utf8");
    return new Response(body, {
      headers: {
        "Content-Type": "application/manifest+json; charset=utf-8",
        "Cache-Control": "public, max-age=0, must-revalidate",
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: "manifest not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }
}
