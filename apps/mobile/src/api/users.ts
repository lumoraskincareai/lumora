import { apiFetch } from "./client";
import { appendImage } from "./uploads";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  isPremium: boolean;
  isAdmin?: boolean;
  /** False for Google-only accounts. Missing on older servers, so treat missing as true. */
  hasPassword?: boolean;
  /** Uploaded profile photo, or null for initials. Missing on older servers. */
  avatarUrl?: string | null;
}

export interface PublicProfile {
  id: string
  name: string
  avatarUrl?: string | null
  memberSince: string
  postCount: number
  reviewCount: number
}

export function getPublicProfile(id: string) {
  return apiFetch<PublicProfile>(`/users/${id}/public`)
}

export function getMyProfile() {
  return apiFetch<UserProfile>("/users/me");
}

export function updateMyProfile(name: string) {
  return apiFetch<UserProfile>("/users/me", {
    method: "PATCH",
    body: JSON.stringify({ name }),
  });
}

/** Uploads a new profile photo (a local image URI) and returns its hosted URL. */
export async function uploadAvatar(uri: string) {
  const formData = new FormData();
  await appendImage(formData, "avatar", uri, 0);
  return apiFetch<{ avatarUrl: string }>("/users/me/avatar", {
    method: "POST",
    body: formData,
  });
}

/** Removes the profile photo; initials are shown again. */
export function removeAvatar() {
  return apiFetch<{ avatarUrl: null }>("/users/me/avatar", { method: "DELETE" });
}

/** Permanently deletes the account. Email accounts send `password`, Google accounts send `confirm: "DELETE"`. */
export function deleteMyAccount(input: { password?: string; confirm?: string }) {
  return apiFetch<{ success: boolean }>("/users/me", {
    method: "DELETE",
    body: JSON.stringify(input),
  });
}

export function registerPushToken(pushToken: string) {
  return apiFetch("/users/push-token", {
    method: "POST",
    body: JSON.stringify({ pushToken }),
  });
}
