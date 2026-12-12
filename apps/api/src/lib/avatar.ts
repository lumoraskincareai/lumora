// src/lib/avatar.ts
//
// Profile photos. User.avatarUrl can hold two kinds of URL:
//  - a photo the person uploaded in Lumora (stored under posts/{userId}/avatar-*.jpg), and
//  - their Google account picture, which Google sign-in has saved there since before uploads
//    existed.
// Only the first is ever shown. Nobody chose to show their Google picture in the community, so
// those users keep the initials avatar until they upload a photo themselves.

import { ownedFiles } from "./deleteAccount";

/** Longest side of a stored profile photo, in pixels. Shown at 18–96 px, so 512 is plenty. */
export const AVATAR_SIZE = 512;

/** The avatar URL safe to send to any client, or null to show initials. */
export function publicAvatarUrl(avatarUrl: string | null | undefined, userId: string): string | null {
  if (!avatarUrl) return null;
  const [owned] = ownedFiles([avatarUrl], userId);
  return owned && /\/avatar-[^/]+$/.test(owned.split("?")[0]!) ? owned : null;
}
