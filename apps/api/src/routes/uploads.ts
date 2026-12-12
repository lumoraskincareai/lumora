// src/routes/uploads.ts
//
// POST /uploads/images — accepts up to 6 images (multipart/form-data,
// field name "images"), compresses each (see lib/imageCompress.ts), stores
// it in R2 and returns the public URLs.
// Posts allow 4 of them; check-ins allow 6.

import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/requireAuth";
import { compressImage, InvalidImageError } from "../lib/imageCompress";
import { storePublicImage, StorageNotConfiguredError } from "../lib/storage";

const router = Router();

const MAX_IMAGES = 6;
const MAX_FILE_SIZE_MB = 8;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024, files: MAX_IMAGES },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      cb(new Error("Only image files are allowed"));
      return;
    }
    cb(null, true);
  },
});


router.post(
  "/images",
  requireAuth,
  upload.array("images", MAX_IMAGES),
  async (req: any, res) => {
    const files = req.files as Express.Multer.File[] | undefined;
    if (!files || files.length === 0) {
      return res.status(400).json({ error: "No images provided" });
    }

    try {
      const urls = await Promise.all(
        files.map(async (file) =>
          storePublicImage(await compressImage(file.buffer), req.userId),
        ),
      );
      res.json({ urls });
    } catch (err) {
      if (err instanceof InvalidImageError) {
        return res.status(400).json({ error: err.message });
      }
      if (err instanceof StorageNotConfiguredError) {
        console.error("[uploads] R2 env vars are missing");
        return res.status(503).json({ error: err.message });
      }
      console.error("[uploads] upload failed:", err);
      res.status(500).json({ error: "Could not upload images" });
    }
  },
);

export default router;
