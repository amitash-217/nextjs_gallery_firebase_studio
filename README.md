# ✨ Pixie Gallery

A beautiful, full-featured Next.js photo gallery app backed by AWS S3. Upload, organize, and view your photos with a colorful, playful UI.

---

## Features

- **📷 Photo Gallery** — Masonry grid with lightbox viewer, keyboard navigation, and zoom
- **📁 Albums** — Create, edit, view, and delete albums with cover photos
- **⬆️ Upload** — Drag-and-drop multi-file upload with direct-to-S3 presigned URLs (no server bottleneck)
- **🔍 Search & Filter** — Search by filename, filter by album, sort by date or name
- **🗑️ Delete** — Delete photos or albums with a single click
- **🌈 Playful UI** — Colorful gradients, smooth animations, glassmorphism, and responsive design
- **🔒 Secure** — Private S3 bucket with 1-hour presigned URLs; no credentials exposed to client

---

## Architecture

```
Browser
  │
  ├─ Next.js App Router (pages + API routes)
  │     │
  │     ├─ /api/photos          → list photos
  │     ├─ /api/photos/[id]     → delete / update photo
  │     ├─ /api/albums          → list / create albums
  │     ├─ /api/albums/[id]     → get / update / delete album
  │     ├─ /api/upload          → generate presigned PUT URL
  │     └─ /api/upload/confirm  → post-upload hook
  │
  └─ AWS S3 Bucket
        ├─ _meta/data.json      ← All metadata (photos + albums manifest)
        └─ uploads/             ← Photo files (UUID-named)
```

**Metadata storage:** Everything is stored in a single `_meta/data.json` JSON file on S3. No database needed. This file is read and written atomically on each API call.

---

## Quick Start

### 1. Clone & Install

```bash
git clone <your-repo>
cd photo-gallery
npm install
```

### 2. AWS Setup

#### Create an S3 Bucket

1. Go to [AWS S3 Console](https://s3.console.aws.amazon.com/)
2. Click **Create bucket**
3. Choose a name and region (e.g. `my-pixie-gallery`, `us-east-1`)
4. **Block all public access** — keep it private (recommended)
5. Click **Create bucket**

#### Set CORS on the bucket

In your bucket → **Permissions** → **Cross-origin resource sharing (CORS)**, paste:

```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["http://localhost:3000", "https://your-production-domain.com"],
    "ExposeHeaders": ["ETag"]
  }
]
```

#### Create an IAM User

1. Go to **IAM** → **Users** → **Create user**
2. Attach this policy (or create a custom one):

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::YOUR-BUCKET-NAME",
        "arn:aws:s3:::YOUR-BUCKET-NAME/*"
      ]
    }
  ]
}
```

3. Create **Access Keys** → copy the **Access Key ID** and **Secret Access Key**

### 3. Configure Environment

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```env
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=AKIA...
AWS_SECRET_ACCESS_KEY=your-secret
AWS_S3_BUCKET=my-pixie-gallery

# Optional: set to "true" if objects are publicly accessible
S3_PUBLIC_BUCKET=false
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) 🎉

---

## Project Structure

```
photo-gallery/
├── app/
│   ├── layout.tsx              # Root layout with navbar + background
│   ├── page.tsx                # Gallery page (all photos)
│   ├── albums/
│   │   ├── page.tsx            # Albums list
│   │   └── [id]/page.tsx       # Album detail
│   ├── upload/page.tsx         # Upload page
│   └── api/
│       ├── photos/route.ts     # GET all photos
│       ├── photos/[id]/route.ts # DELETE / PATCH photo
│       ├── albums/route.ts     # GET all / POST create album
│       ├── albums/[id]/route.ts # GET / PUT / DELETE album
│       ├── upload/route.ts     # POST — get presigned URL
│       └── upload/confirm/route.ts # POST — confirm upload
│
├── components/
│   ├── Navbar.tsx              # Sticky nav with gradient active state
│   ├── PhotoCard.tsx           # Photo card with hover actions
│   ├── Lightbox.tsx            # Full-screen viewer with keyboard nav
│   ├── AlbumCard.tsx           # Album card with context menu
│   ├── AlbumModal.tsx          # Create/edit album modal
│   ├── AssignAlbumModal.tsx    # Move photo to album
│   ├── SelectPhotosModal.tsx   # Add existing photos to album
│   ├── UploadZone.tsx          # Drag-and-drop upload zone
│   ├── EmptyState.tsx          # Friendly empty states
│   ├── PhotoSkeleton.tsx       # Loading skeleton grid
│   └── Toaster.tsx             # Toast notification system
│
├── lib/
│   ├── s3.ts                   # S3 client, manifest read/write, URL helpers
│   └── types.ts                # TypeScript interfaces
│
├── .env.local.example
├── next.config.js
├── tailwind.config.ts
└── tsconfig.json
```

---

## S3 Data Schema

All metadata lives in `_meta/data.json`:

```json
{
  "photos": [
    {
      "id": "uuid",
      "filename": "sunset.jpg",
      "key": "uploads/uuid.jpg",
      "size": 2048000,
      "type": "image/jpeg",
      "albumId": "album-uuid-or-null",
      "uploadedAt": "2024-01-15T10:30:00Z"
    }
  ],
  "albums": [
    {
      "id": "uuid",
      "name": "Summer 2024",
      "description": "Beach days",
      "coverPhotoKey": "uploads/uuid.jpg",
      "photoIds": ["uuid1", "uuid2"],
      "createdAt": "2024-01-10T08:00:00Z",
      "updatedAt": "2024-01-15T10:30:00Z"
    }
  ]
}
```

---

## Upload Flow

```
1. Client selects files
2. POST /api/upload  →  server registers photo in manifest, returns presigned S3 PUT URL
3. Client PUTs file directly to S3 (no data passes through Next.js server)
4. POST /api/upload/confirm  →  server marks upload complete
```

This means large files never pass through your server — only the tiny metadata calls do.

---

## Deployment

### Vercel (recommended)

```bash
npx vercel
```

Add environment variables in Vercel dashboard under **Settings → Environment Variables**.

### Docker

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY . .
RUN npm ci && npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

---

## Customisation Tips

| What | Where |
|------|-------|
| Change colour palette | `tailwind.config.ts` + `app/globals.css` |
| Add user auth | Wrap API routes with NextAuth or Clerk middleware |
| Scale metadata | Swap `lib/s3.ts` manifest helpers for DynamoDB calls |
| Add thumbnails | Call a Lambda or Sharp after upload confirm |
| Increase file size limit | Change `maxSize` in `UploadZone.tsx` and S3 bucket policy |

---

## License

MIT — use freely, build something beautiful! 🌈
