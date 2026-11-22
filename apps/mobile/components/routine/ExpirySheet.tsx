import React from "react";
import { ActivityIndicator, Modal, Pressable, View } from "react-native";
import { Text } from "../ui/Text";
import { EXPIRY_PRESETS } from "../../src/lib/shelfNudge";
import type { Palette } from "../../src/theme/palettes";

/** Bottom sheet with quick expiry choices, so no date picker is needed. */
export function ExpirySheet({
  theme,
  productName,
  busy,
  onPick,
  onDismissForever,
  onClose,
}: {
  theme: Palette;
  /** The product being asked about, or null when the sheet is closed. */
  productName: string | null;
  busy: boolean;
  onPick: (months: number) => void;
  onDismissForever: () => void;
  onClose: () => void;
}) {
  return (
    <Modal visible={productName !== null} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable className="flex-1 justify-end" style={{ backgroundColor: "rgba(0,0,0,0.45)" }} onPress={onClose} accessibilityLabel="Close">
        <Pressable className="p-5" style={{ backgroundColor: theme.card, borderTopLeftRadius: 28, borderTopRightRadius: 28 }} accessibilityViewIsModal>
          <Text style={{ color: theme.foreground, fontSize: 18, fontWeight: "800" }}>When does it expire?</Text>
          <Text numberOfLines={2} style={{ color: theme.muted, fontSize: 13.5, marginTop: 4 }}>
            {productName}. Look for the open-jar symbol or the date on the pack. We&apos;ll let you know when it is close.
          </Text>

          <View className="flex-row flex-wrap gap-2 mt-4">
            {EXPIRY_PRESETS.map((p) => (
              <Pressable
                key={p.months}
                onPress={() => onPick(p.months)}
                disabled={busy}
                accessibilityRole="button"
                className="items-center justify-center rounded-full px-4"
                style={{ height: 44, borderWidth: 1.5, borderColor: theme.primary, backgroundColor: `${theme.primary}0D`, opacity: busy ? 0.6 : 1 }}
              >
                <Text style={{ color: theme.primary, fontWeight: "800", fontSize: 14 }}>{p.label}</Text>
              </Pressable>
            ))}
          </View>

          {busy ? <ActivityIndicator color={theme.primary} style={{ marginTop: 14 }} /> : null}

          <Pressable onPress={onDismissForever} disabled={busy} accessibilityRole="button" className="self-start mt-5">
            <Text style={{ color: theme.muted, fontSize: 13, fontWeight: "700", textDecorationLine: "underline" }}>
              Don&apos;t ask for this product
            </Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
