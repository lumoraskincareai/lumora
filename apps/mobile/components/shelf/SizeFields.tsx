import React from "react";
import { Pressable, View } from "react-native";
import { Layers } from "lucide-react-native";
import { Text, TextInput } from "../ui/Text";
import { Card } from "../ui/Card";
import { UNITS, type Unit } from "../../src/lib/shelfDetails";
import type { Palette } from "../../src/theme/palettes";

/** The size of the pack (50 ml, 30 g, 60 uses...). Controlled: the screen owns the values. */
export function SizeFields({
  theme,
  total,
  unit,
  onTotal,
  onUnit,
}: {
  theme: Palette;
  total: string;
  unit: Unit;
  onTotal: (v: string) => void;
  onUnit: (u: Unit) => void;
}) {
  return (
    <Card className="p-4 mb-4" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
      <View className="flex-row items-center gap-2 mb-1">
        <Layers size={15} color={theme.primary} />
        <Text style={{ color: theme.foreground, fontSize: 14, fontWeight: "700" }}>Size</Text>
        <Text style={{ color: theme.muted, fontSize: 12 }}>(optional)</Text>
      </View>
      <Text style={{ color: theme.muted, fontSize: 12, marginBottom: 12 }}>The volume or weight on the pack. Helps us work out when you will run out.</Text>
      <View className="flex-row gap-2">
        <TextInput
          value={total}
          onChangeText={(t) => onTotal(t.replace(/[^0-9.]/g, ""))}
          placeholder="e.g. 50"
          placeholderTextColor={theme.muted}
          keyboardType="decimal-pad"
          className="flex-1 rounded-xl px-3.5 py-3 text-sm"
          style={{ borderWidth: 1, borderColor: theme.border, backgroundColor: theme.background, color: theme.foreground }}
        />
        <View className="flex-row gap-1.5">
          {UNITS.map((u) => {
            const active = unit === u;
            return (
              <Pressable
                key={u}
                onPress={() => onUnit(u)}
                accessibilityRole="button"
                className="px-3 rounded-xl items-center justify-center"
                style={{
                  height: 46,
                  backgroundColor: active ? theme.primaryLight : theme.background,
                  borderWidth: 1,
                  borderColor: active ? theme.primary : theme.border,
                }}
              >
                <Text style={{ color: active ? theme.primary : theme.muted, fontSize: 12, fontWeight: "700" }}>{u}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </Card>
  );
}
