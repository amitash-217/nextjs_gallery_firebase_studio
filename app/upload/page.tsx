"use client";

import { useState, useEffect } from "react";
import { Upload, Sparkles } from "lucide-react";
import UploadZone from "@/components/UploadZone";
import { Album } from "@/lib/types";

export default function UploadPage() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [selectedAlbum, setSelectedAlbum] = useState<string>("");
  const [uploadKey, setUploadKey] = useState(0);

  useEffect(() => {
    fetch("/api/albums")
      .then((r) => r.json())
      .then(({ albums: a }) => setAlbums(a ?? []));
  }, []);

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-candy mb-6 shadow-xl animate-float">
          <Upload className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl font-extrabold gradient-text">Upload Photos</h1>
        <p className="text-slate-500 mt-2 text-lg">
          Add your memories to the cloud ✨
        </p>
      </div>

      {/* Upload card */}
      <div className="bg-white/80 backdrop-blur rounded-3xl shadow-xl border border-white p-8 space-y-6">
        {/* Album selector */}
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            📁 Add to Album{" "}
            <span className="font-normal text-slate-400">(optional)</span>
          </label>
          <select
            value={selectedAlbum}
            onChange={(e) => setSelectedAlbum(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-purple-400 focus:ring-2 focus:ring-purple-100 outline-none text-slate-700 bg-white appearance-none cursor-pointer text-sm"
          >
            <option value="">No album — save to gallery</option>
            {albums.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
        </div>

        {/* Divider */}
        <div className="border-t border-slate-100" />

        {/* Upload zone */}
        <UploadZone
          key={uploadKey}
          albumId={selectedAlbum || null}
          onUploadComplete={() => setUploadKey((k) => k + 1)}
        />
      </div>

      {/* Tips */}
      <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-6 border border-purple-100">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-4 h-4 text-purple-500" />
          <h3 className="font-semibold text-purple-800 text-sm">Upload Tips</h3>
        </div>
        <ul className="space-y-1.5 text-sm text-slate-600">
          <li>• Supports JPG, PNG, GIF, WebP, and AVIF</li>
          <li>• Maximum 50MB per file</li>
          <li>• Upload multiple files at once by selecting them all</li>
          <li>• Photos are stored securely in your S3 bucket</li>
          <li>• Assign photos to albums to keep things organized</li>
        </ul>
      </div>
    </div>
  );
}
