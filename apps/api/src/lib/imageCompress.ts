// src/lib/imageCompress.ts
//
// Shrinks every uploaded photo before it is stored: turns it upright from EXIF, fits it inside
// 1600×1600 and re-encodes it as JPEG quality 80. A typical 3–5 MB phone photo ends up at
// 150–400 KB. sharp drops all metadata on output by default, which also removes GPS location
// from users' photos.

import sharp from "sharp";

export const MAX_IMAGE_SIDE = 1600;

export class InvalidImageError extends Error {}

export async function compressImage(
  input: Buffer,
  maxSide: number = MAX_IMAGE_SIDE,
): Promise<Buffer> {
  try {
    return await sharp(input, { failOn: "error", limitInputPixels: 50_000_000 })
      .rotate()
      .resize({ width: maxSide, height: maxSide, fit: "inside", withoutEnlargement: true })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer();
  } catch {
    throw new InvalidImageError("That file isn't an image we can read");
  }
}
