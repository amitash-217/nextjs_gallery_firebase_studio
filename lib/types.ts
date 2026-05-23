export interface Photo {
  id: string;
  filename: string;
  key: string;
  size: number;
  type: string;
  albumId: string | null;
  uploadedAt: string;
}

export interface Album {
  id: string;
  name: string;
  description: string;
  coverPhotoKey: string | null;
  photoIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AppData {
  photos: Photo[];
  albums: Album[];
}

export interface PhotoWithUrl extends Photo {
  url: string;
}

export interface AlbumWithPhotos extends Album {
  photos: PhotoWithUrl[];
  coverUrl: string | null;
}

export type UploadStatus = "idle" | "uploading" | "success" | "error";

export interface UploadFile {
  id: string;
  file: File;
  status: UploadStatus;
  progress: number;
  error?: string;
  albumId?: string | null;
}
