import React from "react";
import { View } from "react-native";
import { Droplets, FlaskConical, Layers, Package, Sparkles, Sun, Waves, Wind } from "lucide-react-native";
import { categoryKind, type CategoryKind } from "../../src/lib/productCategory";
import { iconColors } from "../../src/theme/iconColors";

type IconType = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

const LOOK: Record<CategoryKind, { icon: IconType; color: string }> = {
  cleanser: { icon: Droplets, color: iconColors.teal },
  serum: { icon: FlaskConical, color: iconColors.purple },
  moisturiser: { icon: Layers, color: iconColors.pink },
  sunscreen: { icon: Sun, color: iconColors.amber },
  treatment: { icon: Sparkles, color: iconColors.blue },
  mask: { icon: Waves, color: iconColors.green },
  toner: { icon: Wind, color: iconColors.evening },
  other: { icon: Package, color: iconColors.morning },
};

/** A small rounded tile with an icon for the product's kind, in that kind's colour. */
export function ProductTile({ category, size = 40, done = false }: { category?: string | null; size?: number; done?: boolean }) {
  const { icon: Icon, color } = LOOK[categoryKind(category)];
  return (
    <View
      className="items-center justify-center"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.34,
        backgroundColor: `${color}${done ? "14" : "24"}`,
        opacity: done ? 0.7 : 1,
      }}
    >
      <Icon size={size * 0.5} color={color} strokeWidth={2} />
    </View>
  );
}
