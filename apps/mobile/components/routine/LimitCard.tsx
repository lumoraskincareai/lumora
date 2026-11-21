import React from "react";
import { View, Pressable } from "react-native";
import { Crown, Lock } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Text } from "../ui/Text";
import type { Palette } from "../../src/theme/palettes";
import { iconColors } from "../../src/theme/iconColors";

/** Shown when a free account has used all its routines. Leads to the Premium screen. */
export function LimitCard({ theme, limit, onUpgrade }: { theme: Palette; limit: number; onUpgrade: () => void }) {
  const gold = iconColors.amber;
  return (
    <Pressable onPress={onUpgrade} accessibilityRole="button" accessibilityLabel="Go Premium to add more routines">
      {({ pressed }) => (
        <LinearGradient
          colors={[`${gold}2E`, `${gold}0D`]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            borderRadius: 24,
            padding: 16,
            borderWidth: 1,
            borderColor: `${gold}44`,
            flexDirection: "row",
            alignItems: "center",
            transform: [{ scale: pressed ? 0.98 : 1 }],
          }}
        >
          <View
            className="items-center justify-center rounded-2xl"
            style={{ width: 48, height: 48, backgroundColor: theme.card }}
          >
            <Lock size={22} color={gold} />
          </View>
          <View className="flex-1 mx-3">
            <Text style={{ color: theme.foreground, fontSize: 15, fontWeight: "800" }}>Want more routines?</Text>
            <Text style={{ color: theme.muted, fontSize: 12.5, lineHeight: 17, marginTop: 2 }}>
              You&apos;ve used all {limit} free routines. Premium has no limit.
            </Text>
          </View>
          <View className="flex-row items-center gap-1 rounded-full px-3" style={{ height: 36, backgroundColor: gold }}>
            <Crown size={14} color="#fff" fill="#fff" />
            <Text style={{ color: "#fff", fontSize: 12.5, fontWeight: "800" }}>Premium</Text>
          </View>
        </LinearGradient>
      )}
    </Pressable>
  );
}
