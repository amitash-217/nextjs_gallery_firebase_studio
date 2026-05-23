"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus } from "lucide-react";
import AlbumCard from "@/components/AlbumCard";
import AlbumModal from "@/components/AlbumModal";
import EmptyState from "@/components/EmptyState";
import { AlbumWithPhotos } from "@/lib/types";
import { showToast } from "@/components/Toaster";

export default function AlbumsPage() {
  const [albums, setAlbums] = useState<AlbumWithPhotos[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editAlbum, setEditAlbum] = useState<AlbumWithPhotos | null>(null);

  const loadAlbums = useCallback(async () => {
    try {
      const res = await fetch("/api/albums");
      const { albums: a } = await res.json();
      setAlbums(a ?? []);
    } catch {
      showToast("error", "Failed to load albums");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAlbums(); }, [loadAlbums]);

  async function handleCreate(data: { name: string; description: string }) {
    const res = await fetch("/api/albums", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to create album");
    showToast("success", `Album "${data.name}" created! 🎉`);
    loadAlbums();
  }

  async function handleEdit(data: { name: string; description: string }) {
    if (!editAlbum) return;
    const res = await fetch(`/api/albums/${editAlbum.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("Failed to update album");
    showToast("success", "Album updated!");
    loadAlbums();
  }

  async function handleDelete(id: string) {
    try {
      await fetch(`/api/albums/${id}`, { method: "DELETE" });
      setAlbums((prev) => prev.filter((a) => a.id !== id));
      showToast("success", "Album deleted");
    } catch {
      showToast("error", "Failed to delete album");
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-extrabold gradient-text">Albums</h1>
          <p className="text-slate-500 mt-1">
            {loading ? "Loading…" : `${albums.length} album${albums.length !== 1 ? "s" : ""}`}
          </p>
        </div>
        <button
          onClick={() => { setEditAlbum(null); setModalOpen(true); }}
          className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-purple-pink text-white font-semibold shadow-lg hover:shadow-xl hover:scale-105 transition-all"
        >
          <Plus className="w-4 h-4" />
          New Album
        </button>
      </div>

      {/* Grid */}
      {loading ? (
        <AlbumSkeleton />
      ) : albums.length === 0 ? (
        <EmptyState
          icon="📚"
          title="No albums yet"
          description="Create your first album to organize your photos"
          actionLabel="Create Album"
          onAction={() => { setEditAlbum(null); setModalOpen(true); }}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {albums.map((album, i) => (
            <AlbumCard
              key={album.id}
              album={album}
              gradientIndex={i}
              onEdit={(a) => { setEditAlbum(a); setModalOpen(true); }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <AlbumModal
          album={editAlbum}
          onClose={() => { setModalOpen(false); setEditAlbum(null); }}
          onSave={editAlbum ? handleEdit : handleCreate}
        />
      )}
    </div>
  );
}

function AlbumSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-2xl overflow-hidden shadow-md">
          <div className="h-44 shimmer" />
          <div className="p-4 bg-white space-y-2">
            <div className="h-4 w-3/4 shimmer rounded-lg" />
            <div className="h-3 w-1/2 shimmer rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}
