import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const PUBLIC_ID = "Start-your-growth-journey_yn8r8r";

export async function GET() {
  try {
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
