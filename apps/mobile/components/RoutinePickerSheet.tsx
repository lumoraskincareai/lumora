import React, { useEffect, useState } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, View } from "react-native";
import { Moon, Plus, Sun } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { Text } from "./ui/Text";
import { addRoutineStep, getMyRoutines, Routine } from "../src/api/routines";
import { ensureOnShelf } from "../src/api/userProducts";
import type { Palette } from "../src/theme/palettes";

/** Bottom sheet: pick one of your routines to add a product to, or start a new routine with it. */
export function RoutinePickerSheet({
  theme,
  visible,
  productId,
  onClose,
  onNewRoutine,
}: {
  theme: Palette;
  visible: boolean;
  productId: string;
  onClose: () => void;
  onNewRoutine: () => void;
}) {
  const [routines, setRoutines] = useState<Routine[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setRoutines(null);
    getMyRoutines()
      .then(setRoutines)
      .catch(() => setRoutines([]));
  }, [visible]);

  const add = async (routine: Routine) => {
    setBusyId(routine.id);
    try {
      await addRoutineStep(routine.id, productId);
      await ensureOnShelf([productId]);
      Toast.show({ type: "success", text1: `Added to ${routine.name}` });
      onClose();
    } catch (err: any) {
      Toast.show({ type: "error", text1: err.message || "Could not add to routine" });
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable
        className="flex-1 justify-end"
        style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
        onPress={onClose}
        accessibilityLabel="Close"
      >
        <Pressable
          className="rounded-t-3xl p-5"
          style={{ backgroundColor: theme.card, maxHeight: "70%" }}
          accessibilityViewIsModal
        >
          <Text style={{ color: theme.foreground, fontSize: 18, fontWeight: "800" }}>Add to routine</Text>

          {routines === null ? (
            <ActivityIndicator color={theme.primary} style={{ marginVertical: 24 }} />
          ) : (
            <ScrollView className="mt-3">
              {routines.map((r) => {
                const Icon = r.timeOfDay === "morning" ? Sun : Moon;
                const already = r.steps.some((s) => s.productId === productId);
                return (
                  <Pressable
                    key={r.id}
                    disabled={already || busyId !== null}
                    onPress={() => add(r)}
                    accessibilityRole="button"
                    className="flex-row items-center gap-3 rounded-2xl p-3 mb-2"
                    style={{ borderWidth: 1, borderColor: theme.border, opacity: already ? 0.5 : 1 }}
                  >
                    <Icon size={18} color={theme.primary} />
                    <View className="flex-1">
                      <Text style={{ color: theme.foreground, fontWeight: "700" }}>{r.name}</Text>
                      <Text style={{ color: theme.muted, fontSize: 12 }}>
                        {already ? "Already in this routine" : `${r.steps.length} steps`}
                      </Text>
                    </View>
                    {busyId === r.id ? <ActivityIndicator size="small" color={theme.primary} /> : null}
                  </Pressable>
                );
              })}

              <Pressable
                onPress={onNewRoutine}
                accessibilityRole="button"
                className="flex-row items-center gap-3 rounded-2xl p-3"
                style={{ backgroundColor: theme.primary }}
              >
                <Plus size={18} color="#fff" />
                <Text style={{ color: "#fff", fontWeight: "800" }}>New routine with this product</Text>
              </Pressable>
            </ScrollView>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}
