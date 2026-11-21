import React from "react";
import { View, Pressable, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import { ChevronRight, Droplets, Lightbulb, Pencil, SearchX, Sparkles, Target } from "lucide-react-native";
import { Text } from "./ui/Text";
import { Card } from "./ui/Card";
import { ProductTile } from "./routine/ProductTile";
import { TileArt } from "./home/art/TileArt";
import { useTheme } from "../src/theme/ThemeContext";
import { iconColors } from "../src/theme/iconColors";
import { areaKind, chipTint, itemMeta, type AreaKind } from "../src/lib/forYouLook";
import type { ProfileSuggestionsResponse, SuggestedItem } from "../src/api/recommendations";

type IconType = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

const AREA_LOOK: Record<AreaKind, { Icon: IconType; color: string }> = {
  concern: { Icon: Sparkles, color: iconColors.pink },
  skin: { Icon: Droplets, color: iconColors.teal },
  goal: { Icon: Target, color: iconColors.purple },
  other: { Icon: Sparkles, color: iconColors.amber },
};

function ItemCard({ item }: { item: SuggestedItem }) {
  const { theme } = useTheme();
  const router = useRouter();

  const onPress = () => {
    if (item.tag === "owned") router.push("/(main)/my-products");
    else if (item.productId) router.push(`/(main)/product/${item.productId}`);
  };

  const badge =
    item.tag === "owned"
      ? { text: "You own this", color: iconColors.teal }
      : item.tag === "featured"
        ? { text: "Featured", color: iconColors.amber }
        : null;
  const meta = itemMeta(item);

  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${item.name}. ${item.why}`}>
      {({ pressed }) => (
        <View
          className="flex-row items-center"
          style={{
            backgroundColor: theme.card,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: theme.border,
            padding: 12,
            transform: [{ scale: pressed ? 0.98 : 1 }],
          }}
        >
          <ProductTile category={item.category} size={54} />
          <View className="flex-1 mx-3">
            <View className="flex-row items-center gap-2 flex-wrap">
              <Text style={{ color: theme.foreground, fontSize: 14.5, fontWeight: "800", flexShrink: 1 }}>{item.name}</Text>
              {badge ? (
                <View className="rounded-full px-2 py-0.5" style={{ backgroundColor: `${badge.color}22` }}>
                  <Text style={{ color: badge.color, fontSize: 10, fontWeight: "800" }}>{badge.text}</Text>
                </View>
              ) : null}
            </View>
            {meta ? <Text style={{ color: theme.muted, fontSize: 12, marginTop: 2 }}>{meta}</Text> : null}
            <Text style={{ color: theme.muted, fontSize: 12.5, lineHeight: 18, marginTop: 5 }}>{item.why}</Text>
            {item.keyIngredient ? (
              <View
                className="self-start rounded-full px-2.5 py-1 mt-2"
                style={{ backgroundColor: `${iconColors.green}1F` }}
              >
                <Text style={{ color: iconColors.green, fontSize: 11, fontWeight: "800" }}>Key: {item.keyIngredient}</Text>
              </View>
            ) : null}
          </View>
          <ChevronRight size={18} color={theme.muted} />
        </View>
      )}
    </Pressable>
  );
}

export function ForYouSuggestions({ data }: { data: ProfileSuggestionsResponse }) {
  const { theme } = useTheme();
  const router = useRouter();

  return (
    <Card className="overflow-hidden" style={{ backgroundColor: theme.card, borderColor: theme.border, borderRadius: 28 }}>
      {/* Header */}
      <LinearGradient
        colors={[`${theme.primary}30`, `${iconColors.purple}14`, theme.card]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ padding: 18, paddingBottom: 14 }}
      >
        <View className="flex-row items-center">
          <View className="flex-1 pr-3">
            <View className="flex-row items-center gap-1.5">
              <Sparkles size={13} color={theme.primary} />
              <Text style={{ color: theme.primary, fontSize: 11.5, fontWeight: "800", letterSpacing: 1.2 }}>FOR YOU</Text>
            </View>
            <Text accessibilityRole="header" style={{ color: theme.foreground, fontSize: 22, fontWeight: "800", marginTop: 4 }}>
              Suggested for you
            </Text>
            <Text style={{ color: theme.muted, fontSize: 13, lineHeight: 19, marginTop: 3 }}>
              Picked from the answers you gave when you joined.
            </Text>
          </View>
          <TileArt kind="match" size={72} />
        </View>

        {data.basedOn.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={{ marginTop: 14, marginHorizontal: -18 }}
            contentContainerStyle={{ paddingHorizontal: 18, gap: 8 }}
          >
            {data.basedOn.map((chip, i) => {
              const tint = chipTint(i);
              return (
                <View
                  key={chip}
                  className="flex-row items-center gap-1.5 rounded-full px-3"
                  style={{ height: 32, backgroundColor: `${tint}1A`, borderWidth: 1, borderColor: `${tint}40` }}
                >
                  <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: tint }} />
                  <Text style={{ color: theme.foreground, fontSize: 12, fontWeight: "700" }}>{chip}</Text>
                </View>
              );
            })}
          </ScrollView>
        ) : null}
      </LinearGradient>

      <View style={{ padding: 16, gap: 22 }}>
        {data.areas.map((area) => {
          const { Icon, color } = AREA_LOOK[areaKind(area.key)];
          const tip = area.tips[0];
          return (
            <View key={area.key} style={{ gap: 10 }}>
              <View className="flex-row items-center">
                <View className="items-center justify-center rounded-2xl" style={{ width: 40, height: 40, backgroundColor: `${color}22` }}>
                  <Icon size={20} color={color} strokeWidth={2.2} />
                </View>
                <View className="flex-1 ml-3">
                  <Text style={{ color: theme.foreground, fontSize: 16.5, fontWeight: "800" }}>{area.label}</Text>
                  {area.reason ? <Text style={{ color: theme.muted, fontSize: 12, marginTop: 1 }}>{area.reason}</Text> : null}
                </View>
              </View>

              {area.items.length > 0 ? (
                area.items.map((item, i) => <ItemCard key={`${item.productId ?? item.name}-${i}`} item={item} />)
              ) : (
                <View
                  className="flex-row items-center"
                  style={{ borderRadius: 20, padding: 14, backgroundColor: `${color}10`, borderWidth: 1.5, borderStyle: "dashed", borderColor: `${color}55` }}
                >
                  <View className="items-center justify-center rounded-2xl" style={{ width: 40, height: 40, backgroundColor: theme.card }}>
                    <SearchX size={20} color={color} />
                  </View>
                  <Text style={{ flex: 1, marginLeft: 12, color: theme.foreground, fontSize: 13, lineHeight: 19 }}>
                    {area.emptyReason ?? "No matching products yet."}
                  </Text>
                </View>
              )}

              {tip ? (
                <View
                  className="flex-row items-start"
                  style={{ borderRadius: 18, padding: 12, backgroundColor: `${iconColors.green}12`, borderWidth: 1, borderColor: `${iconColors.green}2E` }}
                >
                  <Lightbulb size={18} color={iconColors.green} style={{ marginTop: 1 }} />
                  <View className="flex-1 ml-2.5">
                    <Text style={{ color: iconColors.green, fontSize: 11, fontWeight: "800", letterSpacing: 0.8 }}>FREE TIP</Text>
                    <Text style={{ color: theme.foreground, fontSize: 13, lineHeight: 19, marginTop: 2 }}>{tip}</Text>
                  </View>
                </View>
              ) : null}
            </View>
          );
        })}

        <Pressable
          onPress={() => router.push("/(main)/edit-profile")}
          accessibilityRole="button"
          className="flex-row items-center justify-center gap-2 rounded-full"
          style={{ height: 48, borderWidth: 1.5, borderColor: theme.primary }}
        >
          <Pencil size={16} color={theme.primary} />
          <Text style={{ color: theme.primary, fontSize: 14, fontWeight: "800" }}>Not quite right? Update your skin details</Text>
        </Pressable>
      </View>
    </Card>
  );
}
