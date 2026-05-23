import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getAppData, saveAppData, getUploadPresignedUrl, photoStorageKey } from "@/lib/s3";
import { Photo } from "@/lib/types";

export const dynamic = "force-dynamic";

// POST /api/upload
// Body: { filename, contentType, size, albumId? }
// Returns: { uploadUrl, photoId }
export async function POST(req: Request) {
  try {
    const { filename, contentType, size, albumId } = await req.json();

    if (!filename || !contentType || !size) {
      return NextResponse.json(
        { error: "filename, contentType, and size are required" },
        { status: 400 }
      );
    }

    if (!contentType.startsWith("image/")) {
      return NextResponse.json({ error: "Only image files are allowed" }, { status: 400 });
    }

    if (size > 50 * 1024 * 1024) {
      return NextResponse.json({ error: "File too large (max 50MB)" }, { status: 400 });
    }

    const photoId = uuidv4();
    const key = photoStorageKey(photoId, filename);

    // Generate presigned PUT URL
    const uploadUrl = await getUploadPresignedUrl(key, contentType);

    // Register photo in manifest (status: pending — confirmed later)
    const data = await getAppData();
    const photo: Photo = {
      id: photoId,
      filename,
      key,
      size,
      type: contentType,
      albumId: albumId ?? null,
      uploadedAt: new Date().toISOString(),
    };

    data.photos.push(photo);

    // If albumId provided, add to album
    if (albumId) {
      const album = data.albums.find((a) => a.id === albumId);
      if (album) {
        album.photoIds.push(photoId);
        album.updatedAt = new Date().toISOString();
        if (!album.coverPhotoKey) album.coverPhotoKey = key;
      }
    }

    await saveAppData(data);

    return NextResponse.json({ uploadUrl, photoId, key });
  } catch (err) {
    console.error("[POST /api/upload]", err);
    return NextResponse.json({ error: "Failed to initiate upload" }, { status: 500 });
  }
}
