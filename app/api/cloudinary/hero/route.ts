import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import fs from "fs";
import path from "path";

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const CLOUD_API_KEY = process.env.CLOUDINARY_API_KEY;
const CLOUD_API_SECRET = process.env.CLOUDINARY_API_SECRET;

if (CLOUD_NAME && CLOUD_API_KEY && CLOUD_API_SECRET) {
  cloudinary.config({
    cloud_name: CLOUD_NAME,
    api_key: CLOUD_API_KEY,
    api_secret: CLOUD_API_SECRET,
  });
}

const PUBLIC_ID = "Start-your-growth-journey_yn8r8r";

export async function GET() {
  try {
    // If cloud_name is not supplied, fall back to the static URL defined
    // in `assets.txt` so the frontend still has a working preview in dev.
    if (!CLOUD_NAME) {
      try {
        const assetsPath = path.join(process.cwd(), "assets.txt");
        const content = await fs.promises.readFile(assetsPath, "utf8");
        const match = content.match(
          /https?:\/\/res\.cloudinary\.com\/[\w-]+\/[^\s]+/i
        );
        if (match) {
          return NextResponse.json({ url: match[0] });
        }
      } catch (readErr) {
        // ignore and fall through to error response below
      }

      return NextResponse.json(
        { error: "Missing Cloudinary configuration (CLOUDINARY_CLOUD_NAME)" },
        { status: 500 }
      );
    }

    const resource = await cloudinary.api.resource(PUBLIC_ID, {
      resource_type: "video",
      type: "upload",
    });

    const url = resource?.secure_url || null;
    if (!url) {
      return NextResponse.json(
        { error: "No secure URL returned" },
        { status: 502 }
      );
    }

    return NextResponse.json({ url });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || String(err) },
      { status: 500 }
    );
  }
}
