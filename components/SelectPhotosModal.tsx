"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { X, Plus, Search, Loader2 } from "lucide-react";
import { PhotoWithUrl } from "@/lib/types";
import { showToast } from "@/components/Toaster";
import clsx from "clsx";

interface SelectPhotosModalProps {
  albumId: string;
  existingPhotoIds: string[];
  onClose: () => void;
  onAdded: () => void;
}

export default function SelectPhotosModal({
  albumId,
  existingPhotoIds,
  onClose,
  onAdded,
}: SelectPhotosModalProps) {
  const [allPhotos, setAllPhotos] = useState<PhotoWithUrl[]>([]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/photos")
      .then((r) => r.json())
      .then(({ photos }) => {
        // Only show photos not already in this album
        setAllPhotos((photos ?? []).filter((p: PhotoWithUrl) => !existingPhotoIds.includes(p.id)));
      })
      .finally(() => setLoading(false));
  }, [existingPhotoIds]);

  function togglePhoto(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  async function handleAdd() {
    if (!selected.size) return;
    setSaving(true);
    try {
      await Promise.all(
        Array.from(selected).map((photoId) =>
          fetch(`/api/photos/${photoId}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ albumId }),
          })
        )
      );
      showToast("success", `Added ${selected.size} photo${selected.size !== 1 ? "s" : ""} to album!`);
      onAdded();
    } catch {
      showToast("error", "Failed to add photos");
    } finally {
      setSaving(false);
    }
  }

  const filtered = allPhotos.filter((p) =>
    p.filename.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl animate-scale-in flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100 shrink-0">
          <h2 className="font-bold text-slate-800 text-lg">
            Add Photos to Album
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="px-5 pt-4 pb-2 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search photos…"
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none text-sm text-slate-700"
            />
          </div>
          {selected.size > 0 && (
            <p className="text-xs text-purple-600 font-medium mt-2">
              {selected.size} photo{selected.size !== 1 ? "s" : ""} selected
            </p>
          )}
        </div>

        {/* Photo grid */}
        <div className="flex-1 overflow-y-auto p-5">
          {loading ? (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="aspect-square rounded-xl shimmer" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <p className="text-2xl mb-2">📭</p>
              <p className="text-sm">
                {allPhotos.length === 0
                  ? "All photos are already in this album"
                  : "No photos match your search"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {filtered.map((photo) => {
                const isSelected = selected.has(photo.id);
                return (
                  <button
                    key={photo.id}
                    onClick={() => togglePhoto(photo.id)}
                    className={clsx(
                      "relative aspect-square rounded-xl overflow-hidden transition-all",
                      isSelected
                        ? "ring-3 ring-purple-500 ring-offset-2 scale-95"
                        : "hover:scale-[0.98]"
                    )}
                  >
                    <Image
                      src={photo.url}
                      alt={photo.filename}
                      fill
                      className="object-cover"
                      sizes="150px"
                    />
                    {isSelected && (
                      <div className="absolute inset-0 bg-purple-600/30 flex items-center justify-center">
                        <div className="w-7 h-7 rounded-full bg-purple-600 flex items-center justify-center shadow-lg">
                          <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-5 border-t border-slate-100 shrink-0 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-600 font-medium hover:bg-slate-50 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleAdd}
            disabled={!selected.size || saving}
            className="flex-1 py-3 rounded-xl bg-gradient-purple-pink text-white font-semibold shadow-md hover:shadow-lg hover:scale-[1.02] transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-2"
          >
            {saving ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Adding…</>
            ) : (
              <><Plus className="w-4 h-4" /> Add {selected.size || ""} Photo{selected.size !== 1 ? "s" : ""}</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
