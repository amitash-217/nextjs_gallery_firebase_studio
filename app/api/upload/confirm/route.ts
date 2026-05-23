import { NextResponse } from "next/server";
import { getAppData, saveAppData } from "@/lib/s3";

export const dynamic = "force-dynamic";

// POST /api/upload/confirm
// Called after the client finishes the S3 PUT to mark the photo as confirmed
export async function POST(req: Request) {
  try {
    const { photoId } = await req.json();
    if (!photoId) {
      return NextResponse.json({ error: "photoId required" }, { status: 400 });
    }

    const data = await getAppData();
    const photo = data.photos.find((p) => p.id === photoId);

    if (!photo) {
      return NextResponse.json({ error: "Photo not found" }, { status: 404 });
    }

    // Photo is already saved in manifest from the initiation step.
    // This endpoint exists as a hook for any post-upload logic
    // (e.g. generating thumbnails, sending notifications, etc.)
    await saveAppData(data);

    return NextResponse.json({ success: true, photo });
  } catch (err) {
    console.error("[POST /api/upload/confirm]", err);
    return NextResponse.json({ error: "Failed to confirm upload" }, { status: 500 });
  }
}
