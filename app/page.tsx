"use client";

import { useState, useEffect, useCallback } from "react";
import { Images, Search, Filter, X, SlidersHorizontal } from "lucide-react";
import PhotoCard from "@/components/PhotoCard";
import Lightbox from "@/components/Lightbox";
import AssignAlbumModal from "@/components/AssignAlbumModal";
import EmptyState from "@/components/EmptyState";
import PhotoSkeleton from "@/components/PhotoSkeleton";
import { PhotoWithUrl, Album } from "@/lib/types";
import { showToast } from "@/components/Toaster";
import clsx from "clsx";

type SortOrder = "newest" | "oldest" | "name";

export default function GalleryPage() {
  const [photos, setPhotos] = useState<PhotoWithUrl[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [assignPhoto, setAssignPhoto] = useState<PhotoWithUrl | null>(null);
  const [search, setSearch] = useState("");
  const [filterAlbum, setFilterAlbum] = useState<string>("all");
  const [sort, setSort] = useState<SortOrder>("newest");

  const loadData = useCallback(async () => {
    try {
      const [photosRes, albumsRes] = await Promise.all([
        fetch("/api/photos"),
        fetch("/api/albums"),
      ]);
      const { photos: p } = await photosRes.json();
      const { albums: a } = await albumsRes.json();
      setPhotos(p ?? []);
      setAlbums(a ?? []);
    } catch {
      showToast("error", "Failed to load photos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  async function handleDelete(id: string) {
    try {
      await fetch(`/api/photos/${id}`, { method: "DELETE" });
      setPhotos((prev) => prev.filter((p) => p.id !== id));
      showToast("success", "Photo deleted");
    } catch {
      showToast("error", "Failed to delete photo");
    }
  }

  // Filter & sort
  const filtered = photos
    .filter((p) => {
      const matchesSearch = p.filename.toLowerCase().includes(search.toLowerCase());
      const matchesAlbum =
        filterAlbum === "all"
          ? true
          : filterAlbum === "none"
          ? !p.albumId
          : p.albumId === filterAlbum;
      return matchesSearch && matchesAlbum;
    })
    .sort((a, b) => {
      if (sort === "newest") return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
      if (sort === "oldest") return new Date(a.uploadedAt).getTime() - new Date(b.uploadedAt).getTime();
      return a.filename.localeCompare(b.filename);
    });

  const lightboxPhotos = filtered;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold gradient-text">My Gallery</h1>
          <p className="text-slate-500 mt-1">
            {loading ? "Loading…" : `${photos.length} photo${photos.length !== 1 ? "s" : ""} in your collection`}
          </p>
        </div>
        {/* Stats pills */}
        {!loading && photos.length > 0 && (
          <div className="flex gap-2 flex-wrap">
            <Pill color="purple">{photos.length} Total</Pill>
            <Pill color="pink">{albums.length} Albums</Pill>
            <Pill color="orange">{photos.filter((p) => !p.albumId).length} Unorganized</Pill>
          </div>
        )}
      </div>

      {/* Filters bar */}
      {!loading && photos.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by filename…"
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none text-sm text-slate-700 bg-white/80"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Album filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <select
              value={filterAlbum}
              onChange={(e) => setFilterAlbum(e.target.value)}
              className="pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none text-sm text-slate-700 bg-white/80 appearance-none cursor-pointer"
            >
              <option value="all">All Albums</option>
              <option value="none">Unorganized</option>
              {albums.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="relative">
            <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOrder)}
              className="pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none text-sm text-slate-700 bg-white/80 appearance-none cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">By Name</option>
            </select>
          </div>
        </div>
      )}

      {/* Content */}
      {loading ? (
        <PhotoSkeleton count={12} />
      ) : photos.length === 0 ? (
        <EmptyState
          icon="📷"
          title="No photos yet"
          description="Upload your first photos to get started!"
          actionLabel="Upload Photos"
          actionHref="/upload"
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="🔍"
          title="No photos found"
          description="Try adjusting your search or filters"
          actionLabel="Clear Filters"
          onAction={() => { setSearch(""); setFilterAlbum("all"); }}
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          {filtered.map((photo, i) => (
            <PhotoCard
              key={photo.id}
              photo={photo}
              onClick={() => setLightboxIndex(i)}
              onDelete={handleDelete}
              onAssignAlbum={setAssignPhoto}
            />
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <Lightbox
          photos={lightboxPhotos}
          currentIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onNavigate={setLightboxIndex}
          onDelete={(id) => {
            handleDelete(id);
            setLightboxIndex(null);
          }}
        />
      )}

      {/* Assign to album modal */}
      {assignPhoto && (
        <AssignAlbumModal
          photo={assignPhoto}
          albums={albums}
          onClose={() => setAssignPhoto(null)}
          onAssigned={() => { loadData(); setAssignPhoto(null); }}
        />
      )}
    </div>
  );
}

function Pill({ children, color }: { children: React.ReactNode; color: "purple" | "pink" | "orange" }) {
  const styles = {
    purple: "bg-purple-100 text-purple-700",
    pink: "bg-pink-100 text-pink-700",
    orange: "bg-orange-100 text-orange-700",
  };
  return (
    <span className={clsx("px-3 py-1 rounded-full text-xs font-semibold", styles[color])}>
      {children}
    </span>
  );
}
