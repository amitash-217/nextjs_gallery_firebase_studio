"use client";

import { useEffect, useCallback } from "react";
import Image from "next/image";
import { X, ChevronLeft, ChevronRight, Download, Trash2, Calendar, HardDrive } from "lucide-react";
import { PhotoWithUrl } from "@/lib/types";
import clsx from "clsx";

interface LightboxProps {
  photos: PhotoWithUrl[];
  currentIndex: number;
  onClose: () => void;
  onNavigate: (index: number) => void;
  onDelete: (id: string) => void;
}

export default function Lightbox({
  photos,
  currentIndex,
  onClose,
  onNavigate,
  onDelete,
}: LightboxProps) {
  const photo = photos[currentIndex];
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex < photos.length - 1;

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && hasPrev) onNavigate(currentIndex - 1);
      if (e.key === "ArrowRight" && hasNext) onNavigate(currentIndex + 1);
    },
    [onClose, hasPrev, hasNext, currentIndex, onNavigate]
  );

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [handleKeyDown]);

  if (!photo) return null;

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center animate-fade-in"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/90 backdrop-blur-sm" />

      {/* Main content */}
      <div
        className="relative z-10 flex flex-col w-full h-full max-w-7xl mx-auto p-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-white font-semibold truncate max-w-xs sm:max-w-md">
              {photo.filename}
            </h3>
            <div className="flex items-center gap-4 mt-1 text-white/50 text-xs">
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {new Date(photo.uploadedAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
              <span className="flex items-center gap-1">
                <HardDrive className="w-3 h-3" />
                {formatSize(photo.size)}
              </span>
              <span className="text-white/30">
                {currentIndex + 1} / {photos.length}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={photo.url}
              download={photo.filename}
              target="_blank"
              rel="noreferrer"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all hover:scale-110"
              title="Download"
            >
              <Download className="w-5 h-5" />
            </a>
            <button
              onClick={() => {
                if (confirm("Delete this photo?")) {
                  onDelete(photo.id);
                  if (hasNext) onNavigate(currentIndex + 1);
                  else if (hasPrev) onNavigate(currentIndex - 1);
                  else onClose();
                }
              }}
              className="p-2 rounded-xl bg-white/10 hover:bg-red-500/80 text-white transition-all hover:scale-110"
              title="Delete"
            >
              <Trash2 className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all hover:scale-110"
              title="Close (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Image area */}
        <div className="flex-1 flex items-center justify-center relative min-h-0">
          {/* Prev button */}
          <button
            onClick={() => hasPrev && onNavigate(currentIndex - 1)}
            disabled={!hasPrev}
            className={clsx(
              "absolute left-0 z-10 p-3 rounded-2xl bg-white/10 backdrop-blur text-white transition-all hover:bg-white/20 hover:scale-110",
              !hasPrev && "opacity-0 pointer-events-none"
            )}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Image */}
          <div className="relative w-full h-full animate-scale-in">
            <Image
              src={photo.url}
              alt={photo.filename}
              fill
              className="object-contain"
              sizes="100vw"
              priority
            />
          </div>

          {/* Next button */}
          <button
            onClick={() => hasNext && onNavigate(currentIndex + 1)}
            disabled={!hasNext}
            className={clsx(
              "absolute right-0 z-10 p-3 rounded-2xl bg-white/10 backdrop-blur text-white transition-all hover:bg-white/20 hover:scale-110",
              !hasNext && "opacity-0 pointer-events-none"
            )}
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        {/* Thumbnail strip */}
        {photos.length > 1 && (
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 justify-center">
            {photos.map((p, i) => (
              <button
                key={p.id}
                onClick={() => onNavigate(i)}
                className={clsx(
                  "w-12 h-12 rounded-lg overflow-hidden shrink-0 transition-all",
                  i === currentIndex
                    ? "ring-2 ring-purple-400 ring-offset-2 ring-offset-transparent scale-110"
                    : "opacity-50 hover:opacity-80"
                )}
              >
                <Image
                  src={p.url}
                  alt={p.filename}
                  width={48}
                  height={48}
                  className="object-cover w-full h-full"
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
