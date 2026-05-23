"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Pencil, Trash2, Plus, Images, Star
} from "lucide-react";
import PhotoCard from "@/components/PhotoCard";
import Lightbox from "@/components/Lightbox";
import AlbumModal from "@/components/AlbumModal";
import EmptyState from "@/components/EmptyState";
import PhotoSkeleton from "@/components/PhotoSkeleton";
import SelectPhotosModal from "@/components/SelectPhotosModal";
import { AlbumWithPhotos, PhotoWithUrl } from "@/lib/types";
import { showToast } from "@/components/Toaster";

export default function AlbumDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [album, setAlbum] = useState<AlbumWithPhotos | null>(null);
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [addPhotosOpen, setAddPhotosOpen] = useState(false);

  const loadAlbum = useCallback(async () => {
    try {
      const res = await fetch(`/api/albums/${id}`);
      if (!res.ok) { router.push("/albums"); return; }
      const { album: a } = await res.json();
      setAlbum(a);
    } catch {
      showToast("error", "Failed to load album");
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => { loadAlbum(); }, [loadAlbum]);

  async function handleEdit(data: { name: string; description: string }) {
    const res = await fetch(`/api/albums/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update album");
    showToast("success", "Album updated!");
    loadAlbum();
  }

  async function handleDeleteAlbum() {
    if (!confirm(`Delete album "${album?.name}"? Photos will not be deleted.`)) return;
    try {
      await fetch(`/api/albums/${id}`, { method: "DELETE" });
      showToast("success", "Album deleted");
      router.push("/albums");
    } catch {
      showToast("error", "Failed to delete album");
    }
  }

  async function handleDeletePhoto(photoId: string) {
    try {
      await fetch(`/api/photos/${photoId}`, { method: "DELETE" });
      showToast("success", "Photo deleted");
      loadAlbum();
    } catch {
      showToast("error", "Failed to delete photo");
    }
  }

  async function handleSetCover(photo: PhotoWithUrl) {
    try {
      await fetch(`/api/albums/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coverPhotoKey: photo.key }),
      });
      showToast("success", "Cover photo updated!");
      loadAlbum();
    } catch {
      showToast("error", "Failed to set cover photo");
    }
  }

  async function handleRemoveFromAlbum(photoId: string) {
    try {
      await fetch(`/api/photos/${photoId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ albumId: null }),
      });
      showToast("success", "Photo removed from album");
      loadAlbum();
    } catch {
      showToast("error", "Failed to remove photo");
    }
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="h-8 w-48 shimmer rounded-xl" />
        <div className="h-12 w-64 shimmer rounded-xl" />
        <PhotoSkeleton count={8} />
      </div>
    );
  }

  if (!album) return null;

  return (
    <div className="space-y-8">
      {/* Breadcrumb */}
      <Link
        href="/albums"
        className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-purple-700 transition-colors group"
      >
        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
        All Albums
      </Link>

      {/* Album Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-purple-pink flex items-center justify-center shadow-md">
              <Images className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-800">
                {album.name}
              </h1>
              {album.description && (
                <p className="text-slate-500 mt-0.5">{album.description}</p>
              )}
            </div>
          </div>
          <p className="text-sm text-slate-400 mt-3">
            {album.photos.length} photo{album.photos.length !== 1 ? "s" : ""} ·{" "}
            Created {new Date(album.createdAt).toLocaleDateString(undefined, {
              year: "numeric", month: "long", day: "numeric"
            })}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setAddPhotosOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-purple-pink text-white font-semibold shadow-md hover:shadow-lg hover:scale-105 transition-all text-sm"
          >
            <Plus className="w-4 h-4" /> Add Photos
          </button>
          <button
            onClick={() => setEditOpen(true)}
            className="p-2.5 rounded-xl border border-slate-200 hover:bg-purple-50 hover:border-purple-300 text-slate-600 hover:text-purple-700 transition-all"
            title="Edit album"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            onClick={handleDeleteAlbum}
            className="p-2.5 rounded-xl border border-slate-200 hover:bg-red-50 hover:border-red-300 text-slate-600 hover:text-red-600 transition-all"
            title="Delete album"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Photos Grid */}
      {album.photos.length === 0 ? (
        <EmptyState
          icon="🖼️"
          title="Album is empty"
          description="Add some photos to this album to get started"
          actionLabel="Add Photos"
          onAction={() => setAddPhotosOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          {album.photos.map((photo, i) => (
            <div key={photo.id} className="relative group/wrap">
              <PhotoCard
                photo={photo}
                onClick={() => setLightboxIndex(i)}
                onDelete={handleDeletePhoto}
              />
              {/* Album-specific actions */}
              <div className="absolute top-2 left-2 flex gap-1 opacity-0 group-hover/wrap:opacity-100 transition-all">
                <button
                  onClick={() => handleSetCover(photo)}
                  className="p-1.5 bg-white/90 rounded-lg text-yellow-500 hover:bg-yellow-50 shadow-sm hover:scale-110 transition-all"
                  title="Set as cover"
                >
                  <Star className="w-3.5 h-3.5" fill={album.coverPhotoKey === photo.key ? "currentColor" : "none"} />
                </button>
              </div>
              <div className="absolute bottom-2 left-2 opacity-0 group-hover/wrap:opacity-100 transition-all">
                <button
                  onClick={() => handleRemoveFromAlbum(photo.id)}
                  className="px-2 py-1 bg-white/90 rounded-lg text-xs text-slate-600 hover:bg-red-50 hover:text-red-600 shadow-sm transition-all font-medium"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <Lightbox
          photos={album.photos}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
          onDelete={(pid) => { handleDeletePhoto(pid); setLightboxIndex(null); }}
        />
      )}

      {/* Edit modal */}
      {editOpen && (
        <AlbumModal
          album={album}
          onClose={() => setEditOpen(false)}
          onSave={handleEdit}
        />
      )}

      {/* Add photos modal */}
      {addPhotosOpen && (
        <SelectPhotosModal
          albumId={id}
          existingPhotoIds={album.photoIds}
          onClose={() => setAddPhotosOpen(false)}
          onAdded={() => { setAddPhotosOpen(false); loadAlbum(); }}
        />
      )}
    </div>
  );
}
