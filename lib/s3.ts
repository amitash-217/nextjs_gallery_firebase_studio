import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { AppData } from "./types";

// ─── S3 Client ───────────────────────────────────────────────────────────────

export const s3Client = new S3Client({
  region: process.env.AWS_REGION!,
  endpoint: process.env.MINIO_ENDPOINT_URL!, // e.g., "http://192.168.1.50:9000"
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

export const BUCKET = process.env.AWS_S3_BUCKET!;
const META_KEY = "_meta/data.json";
const IS_PUBLIC = process.env.S3_PUBLIC_BUCKET === "true";

// ─── App Data (Manifest) ─────────────────────────────────────────────────────

export async function getAppData(): Promise<AppData> {
  try {
    const cmd = new GetObjectCommand({ Bucket: BUCKET, Key: META_KEY });
    const res = await s3Client.send(cmd);
    const body = await res.Body?.transformToString();
    if (!body) return { photos: [], albums: [] };
    return JSON.parse(body) as AppData;
  } catch (err: unknown) {
    const error = err as { Code?: string; name?: string };
    if (error.Code === "NoSuchKey" || error.name === "NoSuchKey") {
      return { photos: [], albums: [] };
    }
    throw err;
  }
}

export async function saveAppData(data: AppData): Promise<void> {
  await s3Client.send(
    new PutObjectCommand({
      Bucket: BUCKET,
      Key: META_KEY,
      Body: JSON.stringify(data, null, 2),
      ContentType: "application/json",
    })
  );
}

// ─── URL Helpers ─────────────────────────────────────────────────────────────

export async function getPhotoUrl(key: string): Promise<string> {
  if (IS_PUBLIC) {
    return `https://${BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
  }
  const cmd = new GetObjectCommand({ Bucket: BUCKET, Key: key });
  return getSignedUrl(s3Client, cmd, { expiresIn: 3600 }); // 1 hour
}

export async function getUploadPresignedUrl(
  key: string,
  contentType: string
): Promise<string> {
  const cmd = new PutObjectCommand({
    Bucket: BUCKET,
    Key: key,
    ContentType: contentType,
  });
  return getSignedUrl(s3Client, cmd, { expiresIn: 300 }); // 5 minutes
}

export async function deleteS3Object(key: string): Promise<void> {
  await s3Client.send(
    new DeleteObjectCommand({ Bucket: BUCKET, Key: key })
  );
}

// ─── Key Helpers ─────────────────────────────────────────────────────────────

export function photoStorageKey(photoId: string, filename: string): string {
  const ext = filename.split(".").pop() || "jpg";
  return `uploads/${photoId}.${ext}`;
}
