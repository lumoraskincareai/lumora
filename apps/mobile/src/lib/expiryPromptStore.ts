import AsyncStorage from "@react-native-async-storage/async-storage";

// Shelf items whose "Add expiry date" prompt the person chose not to see again. Kept on the device.
const KEY = "lumora.expiryPromptDismissed";

export async function loadDismissedExpiryPrompts(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export async function saveDismissedExpiryPrompts(ids: string[]): Promise<void> {
  try {
    await AsyncStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    // Not saving only means the prompt can come back.
  }
}
