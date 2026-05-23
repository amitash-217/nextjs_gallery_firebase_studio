"use client";

import Image from "next/image";
import Link from "next/link";
import { Images, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { AlbumWithPhotos } from "@/lib/types";
import clsx from "clsx";

const ALBUM_GRADIENTS = [
  "from-purple-400 to-pink-400",
  "from-pink-400 to-orange-400",
  "from-cyan-400 to-purple-400",
  "from-orange-400 to-yellow-400",
  "from-green-400 to-cyan-400",
  "from-indigo-400 to-purple-400",
];

interface AlbumCardProps {
  album: AlbumWithPhotos;
  gradientIndex: number;
  onEdit: (album: AlbumWithPhotos) => void;
  onDelete: (id: string) => void;
}

export default function AlbumCard({
  album,
  gradientIndex,
  onEdit,
  onDelete,
}: AlbumCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const gradient = ALBUM_GRADIENTS[gradientIndex % ALBUM_GRADIENTS.length];

  return (
    <div className="group relative bg-white rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 overflow-hidden">
      {/* Cover / Gradient */}
      <Link href={`/albums/${album.id}`}>
        <div className={clsx("h-44 bg-gradient-to-br relative", gradient)}>
          {album.coverUrl ? (
            <Image
              src={album.coverUrl}
              alt={album.name}
              fill
              className="object-cover"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <Images className="w-12 h-12 text-white/60" />
            </div>
          )}
          {/* Photo count badge */}
          <div className="absolute bottom-3 right-3 bg-black/50 backdrop-blur text-white text-xs font-medium px-2.5 py-1 rounded-full">
            {album.photoIds.length} photo{album.photoIds.length !== 1 ? "s" : ""}
          </div>
        </div>
      </Link>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link href={`/albums/${album.id}`}>
              <h3 className="font-semibold text-slate-800 truncate hover:text-purple-700 transition-colors">
                {album.name}
              </h3>
            </Link>
            {album.description && (
              <p className="text-sm text-slate-500 mt-0.5 line-clamp-2">
                {album.description}
              </p>
            )}
            <p className="text-xs text-slate-400 mt-1.5">
              Created {new Date(album.createdAt).toLocaleDateString()}
            </p>
          </div>

          {/* Context menu */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition-all"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 top-8 z-20 bg-white rounded-xl shadow-lg border border-slate-100 py-1 min-w-[130px] animate-scale-in">
                  <button
                    onClick={() => { onEdit(album); setMenuOpen(false); }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-slate-700 hover:bg-purple-50 hover:text-purple-700 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      if (confirm(`Delete album "${album.name}"? Photos will not be deleted.`)) {
                        onDelete(album.id);
                      }
                    }}
                    className="flex items-center gap-2 w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
