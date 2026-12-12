import express from "express";
import bcrypt from "bcrypt";
import { prisma } from "../lib/prisma";
import { requireAuth } from "../middleware/requireAuth";
import { isAdminEmail } from "../middleware/requireAdmin";
import { deleteAccountData } from "../lib/deleteAccount";
import multer from "multer";
import { deleteStoredImages, storePublicImage, StorageNotConfiguredError } from "../lib/storage";
import { compressImage, InvalidImageError } from "../lib/imageCompress";
import { AVATAR_SIZE, publicAvatarUrl } from "../lib/avatar";

const router = express.Router();

const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      cb(new Error("Only image files are allowed"));
      return;
    }
    cb(null, true);
  },
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.userId! },
    select: { id: true, name: true, email: true, createdAt: true, isPremium: true, passwordHash: true, avatarUrl: true },
  });
  if (!user) return res.status(404).json({ error: "User not found" });
  // Never send the hash itself. The app only needs to know whether to ask for a password.
  const { passwordHash, avatarUrl, ...publicUser } = user;
  res.json({
    ...publicUser,
    avatarUrl: publicAvatarUrl(avatarUrl, user.id),
    hasPassword: Boolean(passwordHash),
    isAdmin: isAdminEmail(user.email),
  });
});

// POST /users/me/avatar — multipart, field "avatar". Replaces the profile photo and returns
// { avatarUrl }. The old photo is deleted after the new one is saved.
router.post("/me/avatar", requireAuth, avatarUpload.single("avatar"), async (req, res) => {
  const userId = req.userId!;
  if (!req.file) return res.status(400).json({ error: "Choose a photo to upload" });

  let avatarUrl: string;
  try {
    avatarUrl = await storePublicImage(await compressImage(req.file.buffer, AVATAR_SIZE), userId, "avatar-");
  } catch (err) {
    if (err instanceof InvalidImageError) return res.status(400).json({ error: err.message });
    if (err instanceof StorageNotConfiguredError) return res.status(503).json({ error: err.message });
    console.error("[users] avatar upload failed:", err);
    return res.status(500).json({ error: "Could not upload your photo" });
  }

  const before = await prisma.user.findUnique({ where: { id: userId }, select: { avatarUrl: true } });
  await prisma.user.update({ where: { id: userId }, data: { avatarUrl } });
  const old = publicAvatarUrl(before?.avatarUrl, userId);
  if (old) await deleteStoredImages([old]);

  res.json({ avatarUrl });
});

// DELETE /users/me/avatar — removes the profile photo; the app falls back to initials.
router.delete("/me/avatar", requireAuth, async (req, res) => {
  const userId = req.userId!;
  const before = await prisma.user.findUnique({ where: { id: userId }, select: { avatarUrl: true } });
  await prisma.user.update({ where: { id: userId }, data: { avatarUrl: null } });
  const old = publicAvatarUrl(before?.avatarUrl, userId);
  if (old) await deleteStoredImages([old]);
  res.json({ avatarUrl: null });
});

router.patch("/me", requireAuth, async (req, res) => {
  const { name } = req.body;
  if (!name || name.trim().length < 2) {
    return res
      .status(400)
      .json({ error: "Name must be at least 2 characters" });
  }

  const user = await prisma.user.update({
    where: { id: req.userId! },
    data: { name: name.trim() },
    select: { id: true, name: true, email: true },
  });

  res.json(user);
});

// DELETE /users/me — permanently deletes the signed-in account and everything it owns.
// Email accounts must send their password. Google accounts have none, so they send
// { confirm: "DELETE" }. A wrong password is 403, not 401: the app treats 401 as "session
// expired" and logs the person out.
router.delete("/me", requireAuth, async (req, res) => {
  const userId = req.userId!;
  const { password, confirm } = req.body ?? {};

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { passwordHash: true },
  });
  if (!user) return res.status(404).json({ error: "User not found" });

  if (user.passwordHash) {
    if (typeof password !== "string" || !password) {
      return res.status(400).json({ error: "Enter your password to delete your account" });
    }
    if (!(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(403).json({ error: "That password is not correct" });
    }
  } else if (confirm !== "DELETE") {
    return res.status(400).json({ error: 'Type "DELETE" to confirm' });
  }

  let files: string[];
  try {
    files = await prisma.$transaction((tx) => deleteAccountData(tx, userId), {
      timeout: 30_000,
    });
  } catch (err) {
    // Something was added to the account while it was being deleted (for example from another
    // device). Nothing was removed, because the transaction rolled back, so it is safe to retry.
    const code = (err as { code?: unknown }).code;
    if (code === "P2003" || code === "P2034") {
      return res.status(409).json({ error: "Your account changed while deleting it. Please try again" });
    }
    throw err;
  }

  // The account is gone either way, so a storage failure must not fail the request.
  await deleteStoredImages(files).catch((err) =>
    console.error("[users] Could not delete uploaded files:", err),
  );

  res.json({ success: true });
});

router.post("/push-token", requireAuth, async (req, res) => {
  const { pushToken } = req.body;
  if (!pushToken) return res.status(400).json({ error: "pushToken required" });

  await prisma.user.update({
    where: { id: req.userId! },
    data: { pushToken },
  });
  res.json({ success: true });
});


router.get('/:id/public', requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: String(req.params.id) },
    select: { id: true, name: true, createdAt: true, avatarUrl: true },
  })
  if (!user) return res.status(404).json({ error: 'User not found' })

  const [postCount, reviewCount] = await Promise.all([
    prisma.post.count({ where: { userId: user.id } }),
    prisma.review.count({ where: { userId: user.id } }),
  ])

  res.json({
    id: user.id,
    name: user.name,
    avatarUrl: publicAvatarUrl(user.avatarUrl, user.id),
    memberSince: user.createdAt,
    postCount,
    reviewCount,
  })
})

export default router;
