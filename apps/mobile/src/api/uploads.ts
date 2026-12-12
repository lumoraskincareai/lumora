import { Platform } from "react-native";
import { apiFetch } from "./client";

/** Adds one local image URI to a multipart form under `field`. */
export async function appendImage(formData: FormData, field: string, uri: string, index: number) {
  if (Platform.OS === "web") {
    const response = await fetch(uri);
    formData.append(field, await response.blob(), `photo${index}.jpg`);
    return;
  }
  const filename = uri.split("/").pop() || `photo${index}.jpg`;
  const extension = filename.split(".").pop()?.toLowerCase();
  const type = extension === "png" ? "image/png" : "image/jpeg";
  formData.append(field, { uri, name: filename, type } as any);
}

/** Upload local image URIs and return their hosted image URLs. */
export async function uploadImages(uris: string[]): Promise<string[]> {
  const formData = new FormData();
  // In order, so the photos keep the order they were picked in.
  for (const [index, uri] of uris.entries()) {
    await appendImage(formData, "images", uri, index);
  }

  const data = await apiFetch<{ urls: string[] }>("/uploads/images", {
    method: "POST",
    body: formData,
  });
  return data.urls;
}
