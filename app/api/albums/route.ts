import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getAppData, saveAppData, getPhotoUrl } from "@/lib/s3";

export const dynamic = "force-dynamic";

// GET /api/albums — list all albums with photo counts and cover URLs
export async function GET() {
  try {
    const data = await getAppData();

    const albumsWithMeta = await Promise.all(
      data.albums.map(async (album) => {
        const coverUrl = album.coverPhotoKey
          ? await getPhotoUrl(album.coverPhotoKey)
          : null;

        // Hydrate photos for this album
        const albumPhotos = data.photos.filter((p) =>
          album.photoIds.includes(p.id)
        );
        const photosWithUrls = await Promise.all(
          albumPhotos.map(async (p) => ({
            ...p,
            url: await getPhotoUrl(p.key),
          }))
        );

        return { ...album, photos: photosWithUrls, coverUrl };
      })
    );

    // Newest first
    albumsWithMeta.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return NextResponse.json({ albums: albumsWithMeta });
  } catch (err) {
    console.error("[GET /api/albums]", err);
    return NextResponse.json({ error: "Failed to fetch albums" }, { status: 500 });
  }
}

// POST /api/albums — create a new album
export async function POST(req: Request) {
  try {
    const { name, description } = await req.json();

    if (!name?.trim()) {
      return NextResponse.json({ error: "Album name is required" }, { status: 400 });
    }

    const data = await getAppData();
    const now = new Date().toISOString();
    const album = {
      id: uuidv4(),
      name: name.trim(),
      description: description?.trim() ?? "",
      coverPhotoKey: null,
      photoIds: [],
      createdAt: now,
      updatedAt: now,
    };

    data.albums.push(album);
    await saveAppData(data);

    return NextResponse.json({ album }, { status: 201 });
  } catch (err) {
    console.error("[POST /api/albums]", err);
    return NextResponse.json({ error: "Failed to create album" }, { status: 500 });
  }
}
