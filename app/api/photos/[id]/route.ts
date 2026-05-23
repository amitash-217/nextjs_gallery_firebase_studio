import { NextResponse } from "next/server";
import { getAppData, saveAppData, deleteS3Object } from "@/lib/s3";

export const dynamic = "force-dynamic";

// DELETE /api/photos/[id]
export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const data = await getAppData();
    const photo = data.photos.find((p) => p.id === params.id);
    if (!photo) {
      return NextResponse.json({ error: "Photo not found" }, { status: 404 });
    }

    // Delete from S3
    await deleteS3Object(photo.key);

    // Remove from any albums
    data.albums = data.albums.map((album) => ({
      ...album,
      photoIds: album.photoIds.filter((id) => id !== params.id),
      coverPhotoKey:
        album.coverPhotoKey === photo.key ? null : album.coverPhotoKey,
      updatedAt: album.photoIds.includes(params.id)
        ? new Date().toISOString()
        : album.updatedAt,
    }));

    // Remove photo record
    data.photos = data.photos.filter((p) => p.id !== params.id);

    await saveAppData(data);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[DELETE /api/photos/[id]]", err);
    return NextResponse.json({ error: "Failed to delete photo" }, { status: 500 });
  }
}

// PATCH /api/photos/[id] — update albumId
export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const body = await req.json();
    const data = await getAppData();

    const photoIdx = data.photos.findIndex((p) => p.id === params.id);
    if (photoIdx === -1) {
      return NextResponse.json({ error: "Photo not found" }, { status: 404 });
    }

    const photo = data.photos[photoIdx];
    const oldAlbumId = photo.albumId;
    const newAlbumId = body.albumId ?? null;

    // Remove from old album
    if (oldAlbumId) {
      const oldAlbum = data.albums.find((a) => a.id === oldAlbumId);
      if (oldAlbum) {
        oldAlbum.photoIds = oldAlbum.photoIds.filter((id) => id !== params.id);
        oldAlbum.updatedAt = new Date().toISOString();
        if (oldAlbum.coverPhotoKey === photo.key) oldAlbum.coverPhotoKey = null;
      }
    }

    // Add to new album
    if (newAlbumId) {
      const newAlbum = data.albums.find((a) => a.id === newAlbumId);
      if (newAlbum && !newAlbum.photoIds.includes(params.id)) {
        newAlbum.photoIds.push(params.id);
        newAlbum.updatedAt = new Date().toISOString();
        if (!newAlbum.coverPhotoKey) newAlbum.coverPhotoKey = photo.key;
      }
    }

    // Update photo
    data.photos[photoIdx] = { ...photo, albumId: newAlbumId };

    await saveAppData(data);
    return NextResponse.json({ success: true, photo: data.photos[photoIdx] });
  } catch (err) {
    console.error("[PATCH /api/photos/[id]]", err);
    return NextResponse.json({ error: "Failed to update photo" }, { status: 500 });
  }
}
