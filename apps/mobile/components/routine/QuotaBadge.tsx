import React from "react";
import { Pressable } from "react-native";
import { Crown } from "lucide-react-native";
import { Text } from "../ui/Text";
import type { RoutineQuota } from "../../src/lib/premium";
import { iconColors } from "../../src/theme/iconColors";

/** "1 of 2 free" pill for free accounts. Tapping it opens the Premium screen. Hidden for Premium. */
export function QuotaBadge({ quota, onPress }: { quota: RoutineQuota; onPress: () => void }) {
  if (!quota.badge) return null;
  const gold = iconColors.amber;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${quota.badge} routines. Open Premium`}
      className="flex-row items-center gap-1.5 self-start rounded-full px-3 py-1.5"
      style={{ backgroundColor: `${gold}22`, borderWidth: 1, borderColor: `${gold}44` }}
    >
      <Crown size={13} color={gold} fill={quota.atLimit ? gold : "transparent"} />
      <Text style={{ color: gold, fontSize: 12, fontWeight: "800" }}>{quota.badge}</Text>
    </Pressable>
  );
}
