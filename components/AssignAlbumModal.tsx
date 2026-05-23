"use client";

import { useState } from "react";
import Image from "next/image";
import { X, BookImage, Check } from "lucide-react";
import { PhotoWithUrl, Album } from "@/lib/types";
import { showToast } from "@/components/Toaster";
import clsx from "clsx";

interface AssignAlbumModalProps {
  photo: PhotoWithUrl;
  albums: Album[];
  onClose: () => void;
  onAssigned: () => void;
}

export default function AssignAlbumModal({
  photo,
  albums,
  onClose,
  onAssigned,
}: AssignAlbumModalProps) {
  const [selected, setSelected] = useState<string | null>(photo.albumId);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      const res = await fetch(`/api/photos/${photo.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ albumId: selected }),
      });
      if (!res.ok) throw new Error();
      const albumName = albums.find((a) => a.id === selected)?.name;
      showToast("success", albumName ? `Added to "${albumName}"!` : "Removed from album");
      onAssigned();
    } catch {
      showToast("error", "Failed to update album");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm animate-scale-in overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h2 className="font-bold text-slate-800 flex items-center gap-2">
            <BookImage className="w-5 h-5 text-purple-600" />
            Add to Album
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 transition-all">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Photo preview */}
        <div className="relative h-32 bg-slate-100">
          <Image src={photo.url} alt={photo.filename} fill className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
          <p className="absolute bottom-2 left-3 text-white text-xs font-medium truncate max-w-[200px]">
            {photo.filename}
          </p>
        </div>

        {/* Album list */}
        <div className="p-4 space-y-1.5 max-h-64 overflow-y-auto">
          {/* No album option */}
          <AlbumOption
            label="No album (unorganized)"
            emoji="📁"
            selected={selected === null}
            onClick={() => setSelected(null)}
          />
          {albums.length === 0 && (
            <p className="text-sm text-slate-400 text-center py-4">
              No albums yet. Create one first!
            </p>
          )}
          {albums.map((album) => (
            <AlbumOption
              key={album.id}
              label={album.name}
              emoji="🖼️"
              description={`${album.photoIds.length} photos`}
              selected={selected === album.id}
              onClick={() => setSelected(album.id)}
            />
          ))}
        </div>

        {/* Actions */}
        <div className="p-4 border-t border-slate-100 flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-all"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 py-2.5 rounded-xl bg-gradient-purple-pink text-white text-sm font-semibold shadow-md hover:shadow-lg hover:scale-[1.02] transition-all disabled:opacity-60"
          >
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}

function AlbumOption({
  label, emoji, description, selected, onClick,
}: {
  label: string; emoji: string; description?: string; selected: boolean; onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={clsx(
        "w-full flex items-center gap-3 p-3 rounded-xl text-left transition-all",
        selected
          ? "bg-purple-50 border-2 border-purple-300"
          : "border-2 border-transparent hover:bg-slate-50"
      )}
    >
      <span className="text-xl">{emoji}</span>
      <div className="flex-1 min-w-0">
        <p className={clsx("text-sm font-medium truncate", selected ? "text-purple-700" : "text-slate-700")}>
          {label}
        </p>
        {description && <p className="text-xs text-slate-400">{description}</p>}
      </div>
      {selected && <Check className="w-4 h-4 text-purple-600 shrink-0" />}
    </button>
  );
}
