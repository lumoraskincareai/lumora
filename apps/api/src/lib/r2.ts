// src/lib/r2.ts
//
// Cloudflare R2 storage (S3-compatible). Free tier: 10 GB stored, 1M writes and 10M reads a
// month, and no egress fees.
//
// Public bucket: post images, check-in photos, face scans, avatars. Served from
// R2_PUBLIC_BASE_URL (an r2.dev subdomain or a custom domain on the bucket).
//
// Env: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_PUBLIC_BUCKET,
// R2_PUBLIC_BASE_URL. Without them the API still boots; uploads fail (see storage.ts).

import {
  S3Client,
  PutObjectCommand,
  DeleteObjectsCommand,
} from "@aws-sdk/client-s3";

let client: S3Client | null = null;

function getClient(): S3Client | null {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  if (!accountId || !accessKeyId || !secretAccessKey) return null;
  client ??= new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });
  return client;
}

function publicBaseUrl(): string | null {
  const base = process.env.R2_PUBLIC_BASE_URL;
  return base ? base.replace(/\/+$/, "") : null;
}

/** True when uploads to the public R2 bucket can work. */
export function isR2PublicConfigured(): boolean {
  return Boolean(getClient() && process.env.R2_PUBLIC_BUCKET && publicBaseUrl());
}

/** Uploads to the public bucket under `key` and returns the public URL. */
export async function putPublicObject(
  key: string,
  body: Buffer,
  contentType: string,
): Promise<string> {
  const s3 = getClient();
  const bucket = process.env.R2_PUBLIC_BUCKET;
  const base = publicBaseUrl();
  if (!s3 || !bucket || !base) throw new Error("R2 storage is not configured");

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      // Keys are random and never overwritten, so files can be cached forever.
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  return `${base}/${key}`;
}

/**
 * The object key for a URL in the public bucket, or null when the URL isn't one of ours
 * (for example a URL from the old Supabase storage, or anything a client made up).
 */
export function publicKeyFromUrl(url: string): string | null {
  const base = publicBaseUrl();
  if (!base || !url.startsWith(`${base}/`)) return null;
  const key = url.slice(base.length + 1).split("?")[0]!;
  if (!key || /%|\\|\.\./.test(key)) return null;
  return key;
}

/** Deletes public-bucket objects by URL. URLs that aren't ours are ignored. Never throws. */
export async function deletePublicObjects(urls: string[]): Promise<void> {
  const s3 = getClient();
  const bucket = process.env.R2_PUBLIC_BUCKET;
  const keys = urls.map(publicKeyFromUrl).filter((k): k is string => Boolean(k));
  if (!s3 || !bucket || keys.length === 0) return;

  try {
    // DeleteObjects takes at most 1000 keys per call.
    for (let i = 0; i < keys.length; i += 1000) {
      await s3.send(
        new DeleteObjectsCommand({
          Bucket: bucket,
          Delete: { Objects: keys.slice(i, i + 1000).map((Key) => ({ Key })), Quiet: true },
        }),
      );
    }
  } catch (err) {
    // The DB row is the source of truth; an orphaned file is a cost, not a user-facing failure.
    console.error("[r2] Failed to delete objects:", keys, err);
  }
}
