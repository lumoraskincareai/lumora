import React from "react";
import { Modal, Pressable, View, ActivityIndicator } from "react-native";
import { Text } from "./ui/Text";
import type { Palette } from "../src/theme/palettes";

/** A centred confirm dialog. Unlike Alert.alert it also works on web. */
export function ConfirmDialog({
  theme,
  visible,
  title,
  message,
  confirmLabel,
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}: {
  theme: Palette;
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const accent = danger ? "#DC2626" : theme.primary;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View className="flex-1 items-center justify-center px-6" style={{ backgroundColor: "rgba(0,0,0,0.5)" }}>
        <View className="w-full rounded-3xl p-5" style={{ backgroundColor: theme.card }} accessibilityViewIsModal>
          <Text style={{ color: theme.foreground, fontSize: 18, fontWeight: "800", textAlign: "center" }}>{title}</Text>
          <Text style={{ color: theme.muted, fontSize: 13.5, lineHeight: 20, textAlign: "center", marginTop: 8 }}>{message}</Text>
          <View className="flex-row gap-3 mt-5">
            <Pressable
              onPress={onCancel}
              disabled={busy}
              accessibilityRole="button"
              className="flex-1 items-center justify-center rounded-full"
              style={{ height: 48, borderWidth: 1, borderColor: theme.border }}
            >
              <Text style={{ color: theme.foreground, fontWeight: "700", fontSize: 14 }}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={onConfirm}
              disabled={busy}
              accessibilityRole="button"
              className="flex-1 flex-row items-center justify-center gap-2 rounded-full"
              style={{ height: 48, backgroundColor: accent, opacity: busy ? 0.6 : 1 }}
            >
              {busy ? <ActivityIndicator size="small" color="#fff" /> : null}
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 14 }}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
