// src/lib/storage.ts
//
// The one place routes go through to store or delete user images, all in Cloudflare R2
// (see r2.ts and docs/R2_SETUP.md). Without the R2 env vars the API still boots; uploads fail
// with a clear error and deletes do nothing.
//
// Every key lives under posts/{userId}/, which ownedFiles() in deleteAccount.ts relies on.

import { randomUUID } from "crypto";
import { deletePublicObjects, isR2PublicConfigured, putPublicObject } from "./r2";

export class StorageNotConfiguredError extends Error {}

/**
 * Stores an already-compressed JPEG in the public bucket and returns its URL. `prefix` starts
 * the file name (profile photos use "avatar-", which publicAvatarUrl checks for).
 */
export async function storePublicImage(jpeg: Buffer, userId: string, prefix = ""): Promise<string> {
  if (!isR2PublicConfigured()) {
    throw new StorageNotConfiguredError("Photo uploads aren't available right now");
  }
  return putPublicObject(`posts/${userId}/${prefix}${randomUUID()}.jpg`, jpeg, "image/jpeg");
}

/**
 * Deletes stored images by URL. URLs outside our R2 bucket (such as photos uploaded to Supabase
 * before the move) are skipped. Never throws.
 */
export async function deleteStoredImages(urls: string[]): Promise<void> {
  if (!urls || urls.length === 0) return;
  await deletePublicObjects(urls);
}
