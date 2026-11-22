import React from "react";
import { View } from "react-native";
import { Image } from "expo-image";
import { productKind, type CategoryKind } from "../../src/lib/productCategory";
import { iconColors } from "../../src/theme/iconColors";
import { ProductBottle } from "./ProductBottle";

const COLOR: Record<CategoryKind, string> = {
  cleanser: iconColors.teal,
  serum: iconColors.purple,
  moisturiser: iconColors.pink,
  sunscreen: iconColors.amber,
  treatment: iconColors.blue,
  mask: iconColors.green,
  toner: iconColors.evening,
  haircare: iconColors.green,
  supplement: iconColors.morning,
  other: iconColors.morning,
};

/**
 * A small rounded tile for a product: its photo when it has one, otherwise a little illustration of
 * its pack (bottle, jar, tube...) in that kind's colour. The kind comes from the category and name.
 */
export function ProductTile({
  category,
  name,
  imageUrl,
  size = 40,
  done = false,
}: {
  category?: string | null;
  name?: string | null;
  imageUrl?: string | null;
  size?: number;
  done?: boolean;
}) {
  const kind = productKind(category, name);
  const color = COLOR[kind];
  return (
    <View
      className="items-center justify-center overflow-hidden"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.34,
        backgroundColor: imageUrl ? "#FFFFFF" : `${color}${done ? "14" : "24"}`,
        borderWidth: imageUrl ? 1 : 0,
        borderColor: `${color}33`,
        opacity: done ? 0.7 : 1,
      }}
    >
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={{ width: "86%", height: "86%" }} contentFit="contain" />
      ) : (
        <ProductBottle kind={kind} color={color} size={size * 0.72} />
      )}
    </View>
  );
}
