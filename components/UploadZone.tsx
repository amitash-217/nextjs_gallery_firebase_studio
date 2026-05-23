"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, CheckCircle, AlertCircle, Loader2, Image as ImageIcon } from "lucide-react";
import clsx from "clsx";
import { UploadFile } from "@/lib/types";
import { v4 as uuidv4 } from "uuid";

interface UploadZoneProps {
  albumId?: string | null;
  onUploadComplete: () => void;
}

export default function UploadZone({ albumId, onUploadComplete }: UploadZoneProps) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback((accepted: File[]) => {
    const newFiles: UploadFile[] = accepted.map((file) => ({
      id: uuidv4(),
      file,
      status: "idle",
      progress: 0,
      albumId: albumId ?? null,
    }));
    setFiles((prev) => [...prev, ...newFiles]);
  }, [albumId]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".gif", ".webp", ".avif"] },
    maxSize: 50 * 1024 * 1024, // 50MB
  });

  function removeFile(id: string) {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }

  async function uploadAll() {
    const pendingFiles = files.filter((f) => f.status === "idle");
    if (!pendingFiles.length) return;
    setUploading(true);

    for (const uploadFile of pendingFiles) {
      setFiles((prev) =>
        prev.map((f) => f.id === uploadFile.id ? { ...f, status: "uploading", progress: 10 } : f)
      );

      try {
        // 1. Get presigned URL + register photo metadata
        const res = await fetch("/api/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            filename: uploadFile.file.name,
            contentType: uploadFile.file.type,
            size: uploadFile.file.size,
            albumId: uploadFile.albumId ?? null,
          }),
        });

        if (!res.ok) throw new Error("Failed to get upload URL");
        const { uploadUrl, photoId } = await res.json();

        setFiles((prev) =>
          prev.map((f) => f.id === uploadFile.id ? { ...f, progress: 30 } : f)
        );

        // 2. Upload directly to S3
        const uploadRes = await fetch(uploadUrl, {
          method: "PUT",
          body: uploadFile.file,
          headers: { "Content-Type": uploadFile.file.type },
        });

        if (!uploadRes.ok) throw new Error("S3 upload failed");

        setFiles((prev) =>
          prev.map((f) => f.id === uploadFile.id ? { ...f, progress: 80 } : f)
        );

        // 3. Confirm upload
        await fetch(`/api/upload/confirm`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ photoId }),
        });

        setFiles((prev) =>
          prev.map((f) =>
            f.id === uploadFile.id ? { ...f, status: "success", progress: 100 } : f
          )
        );
      } catch (err) {
        console.error(err);
        setFiles((prev) =>
          prev.map((f) =>
            f.id === uploadFile.id
              ? { ...f, status: "error", error: "Upload failed" }
              : f
          )
        );
      }
    }

    setUploading(false);
    onUploadComplete();
  }

  const hasPending = files.some((f) => f.status === "idle");
  const allDone = files.length > 0 && files.every((f) => f.status === "success");

  return (
    <div className="space-y-6">
      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={clsx(
          "border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer transition-all duration-300",
          isDragActive
            ? "border-purple-500 bg-purple-50 scale-[1.02]"
            : "border-slate-300 hover:border-purple-400 hover:bg-purple-50/50"
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-4">
          <div
            className={clsx(
              "w-20 h-20 rounded-2xl flex items-center justify-center transition-all",
              isDragActive
                ? "bg-gradient-purple-pink scale-110 shadow-lg shadow-purple-200"
                : "bg-gradient-to-br from-purple-100 to-pink-100"
            )}
          >
            <Upload
              className={clsx(
                "w-8 h-8 transition-colors",
                isDragActive ? "text-white" : "text-purple-500"
              )}
            />
          </div>
          <div>
            <p className="text-lg font-semibold text-slate-700">
              {isDragActive ? "Drop your photos here! 🎉" : "Drag & drop photos here"}
            </p>
            <p className="text-sm text-slate-500 mt-1">
              or <span className="text-purple-600 font-medium">click to browse</span> your files
            </p>
            <p className="text-xs text-slate-400 mt-2">
              JPG, PNG, GIF, WebP, AVIF · Max 50MB per file
            </p>
          </div>
        </div>
      </div>

      {/* File list */}
      {files.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-slate-700">
              {files.length} file{files.length !== 1 ? "s" : ""} selected
            </h3>
            {allDone && (
              <span className="text-emerald-600 text-sm font-medium flex items-center gap-1">
                <CheckCircle className="w-4 h-4" /> All uploaded!
              </span>
            )}
          </div>

          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {files.map((f) => (
              <FileItem key={f.id} file={f} onRemove={removeFile} />
            ))}
          </div>
        </div>
      )}

      {/* Upload button */}
      {hasPending && (
        <button
          onClick={uploadAll}
          disabled={uploading}
          className="w-full py-3.5 rounded-2xl bg-gradient-purple-pink text-white font-bold text-lg shadow-lg hover:shadow-xl hover:scale-[1.02] transition-all disabled:opacity-60 disabled:scale-100 flex items-center justify-center gap-2"
        >
          {uploading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Uploading…
            </>
          ) : (
            <>
              <Upload className="w-5 h-5" />
              Upload {files.filter((f) => f.status === "idle").length} Photo
              {files.filter((f) => f.status === "idle").length !== 1 ? "s" : ""}
            </>
          )}
        </button>
      )}
    </div>
  );
}

function FileItem({ file, onRemove }: { file: UploadFile; onRemove: (id: string) => void }) {
  const icon = {
    idle: <ImageIcon className="w-4 h-4 text-slate-400" />,
    uploading: <Loader2 className="w-4 h-4 text-purple-500 animate-spin" />,
    success: <CheckCircle className="w-4 h-4 text-emerald-500" />,
    error: <AlertCircle className="w-4 h-4 text-red-500" />,
  }[file.status];

  const formatSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
      {icon}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-slate-700 truncate">{file.file.name}</p>
          <span className="text-xs text-slate-400 ml-2 shrink-0">{formatSize(file.file.size)}</span>
        </div>
        {file.status === "uploading" && (
          <div className="mt-1.5 h-1 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-gradient-purple-pink rounded-full transition-all duration-300"
              style={{ width: `${file.progress}%` }}
            />
          </div>
        )}
        {file.status === "error" && (
          <p className="text-xs text-red-500 mt-0.5">{file.error}</p>
        )}
      </div>
      {file.status === "idle" && (
        <button
          onClick={() => onRemove(file.id)}
          className="p-1 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 transition-all"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
