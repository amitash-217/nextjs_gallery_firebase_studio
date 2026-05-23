"use client";

import { useState } from "react";
import Image from "next/image";
import { Trash2, BookImage } from "lucide-react";
import clsx from "clsx";
import { PhotoWithUrl } from "@/lib/types";

interface PhotoCardProps {
  photo: PhotoWithUrl;
  onClick: () => void;
  onDelete: (id: string) => void;
  onAssignAlbum?: (photo: PhotoWithUrl) => void;
  selectable?: boolean;
  selected?: boolean;
  onSelect?: (id: string) => void;
}

export default function PhotoCard({
  photo,
  onClick,
  onDelete,
  onAssignAlbum,
  selectable,
  selected,
  onSelect,
}: PhotoCardProps) {
  const [hovered, setHovered] = useState(false);
  const [imgError, setImgError] = useState(false);

  return (
    <div
      className={clsx(
        "photo-card relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 group",
        "shadow-md hover:shadow-xl hover:-translate-y-1",
        selected && "ring-4 ring-purple-500 ring-offset-2"
      )}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => {
        if (selectable) onSelect?.(photo.id);
        else onClick();
      }}
    >
      {/* Image */}
      <div className="aspect-square bg-gradient-to-br from-purple-100 to-pink-100">
        {!imgError ? (
          <Image
            src={photo.url}
            alt={photo.filename}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            onError={() => setImgError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-purple-300">
            <ImageFallback />
          </div>
        )}
      </div>

      {/* Hover overlay */}
      <div
        className={clsx(
          "absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent",
          "transition-opacity duration-300",
          hovered ? "opacity-100" : "opacity-0"
        )}
      />

      {/* Actions */}
      {!selectable && (
        <div
          className={clsx(
            "absolute bottom-2 right-2 flex gap-1.5 transition-all duration-300",
            hovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
          )}
        >
          {onAssignAlbum && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onAssignAlbum(photo);
              }}
              className="p-2 bg-white/90 rounded-lg hover:bg-white text-purple-600 shadow-md hover:scale-110 transition-all"
              title="Add to album"
            >
              <BookImage className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (confirm("Delete this photo?")) onDelete(photo.id);
            }}
            className="p-2 bg-white/90 rounded-lg hover:bg-red-50 text-red-500 shadow-md hover:scale-110 transition-all"
            title="Delete photo"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Filename on hover */}
      {!selectable && (
        <div
          className={clsx(
            "absolute bottom-0 left-0 right-0 p-3 transition-all duration-300",
            hovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
          )}
        >
          <p className="text-white text-xs truncate font-medium drop-shadow">
            {photo.filename}
          </p>
        </div>
      )}

      {/* Selection indicator */}
      {selectable && (
        <div className="absolute top-2 right-2">
          <div
            className={clsx(
              "w-6 h-6 rounded-full border-2 transition-all",
              selected
                ? "bg-purple-600 border-purple-600"
                : "bg-white/80 border-white"
            )}
          >
            {selected && (
              <svg className="w-full h-full text-white p-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ImageFallback() {
  return (
    <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}
