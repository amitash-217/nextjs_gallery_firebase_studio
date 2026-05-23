import { NextResponse } from "next/server";
import { getAppData, getPhotoUrl } from "@/lib/s3";

export const dynamic = "force-dynamic";

// GET /api/photos — list all photos with presigned URLs
export async function GET() {
  try {
    const data = await getAppData();

    const photosWithUrls = await Promise.all(
      data.photos.map(async (photo) => ({
        ...photo,
        url: await getPhotoUrl(photo.key),
      }))
    );

    // Newest first
    photosWithUrls.sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );

    return NextResponse.json({ photos: photosWithUrls });
  } catch (err) {
    console.error("[GET /api/photos]", err);
    return NextResponse.json({ error: "Failed to fetch photos" }, { status: 500 });
  }
}
