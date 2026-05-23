import { NextResponse } from "next/server";
import { getAppData, saveAppData, getPhotoUrl } from "@/lib/s3";

export const dynamic = "force-dynamic";

// GET /api/albums/[id]
export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const data = await getAppData();
    const album = data.albums.find((a) => a.id === params.id);

    if (!album) {
      return NextResponse.json({ error: "Album not found" }, { status: 404 });
    }

    const albumPhotos = data.photos.filter((p) => album.photoIds.includes(p.id));
    const photosWithUrls = await Promise.all(
      albumPhotos.map(async (p) => ({ ...p, url: await getPhotoUrl(p.key) }))
    );
    photosWithUrls.sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );

    const coverUrl = album.coverPhotoKey
      ? await getPhotoUrl(album.coverPhotoKey)
      : null;

    return NextResponse.json({
      album: { ...album, photos: photosWithUrls, coverUrl },
    });
  } catch (err) {
    console.error("[GET /api/albums/[id]]", err);
    return NextResponse.json({ error: "Failed to fetch album" }, { status: 500 });
  }
}

// PUT /api/albums/[id] — update name/description
export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { name, description, coverPhotoKey } = await req.json();
    const data = await getAppData();

    const idx = data.albums.findIndex((a) => a.id === params.id);
    if (idx === -1) {
      return NextResponse.json({ error: "Album not found" }, { status: 404 });
    }

    if (name !== undefined && !name?.trim()) {
      return NextResponse.json({ error: "Album name cannot be empty" }, { status: 400 });
    }

    data.albums[idx] = {
      ...data.albums[idx],
      ...(name !== undefined && { name: name.trim() }),
      ...(description !== undefined && { description: description.trim() }),
      ...(coverPhotoKey !== undefined && { coverPhotoKey }),
      updatedAt: new Date().toISOString(),
    };

    await saveAppData(data);
    return NextResponse.json({ album: data.albums[idx] });
  } catch (err) {
    console.error("[PUT /api/albums/[id]]", err);
    return NextResponse.json({ error: "Failed to update album" }, { status: 500 });
  }
}

// DELETE /api/albums/[id] — delete album (photos remain unorganized)
export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const data = await getAppData();
    const album = data.albums.find((a) => a.id === params.id);

    if (!album) {
      return NextResponse.json({ error: "Album not found" }, { status: 404 });
    }

    // Un-assign photos from this album
    data.photos = data.photos.map((p) =>
      p.albumId === params.id ? { ...p, albumId: null } : p
    );

    // Remove album
    data.albums = data.albums.filter((a) => a.id !== params.id);

    await saveAppData(data);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[DELETE /api/albums/[id]]", err);
    return NextResponse.json({ error: "Failed to delete album" }, { status: 500 });
  }
}
