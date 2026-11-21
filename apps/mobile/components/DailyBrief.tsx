import React from "react";
import { View, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { LinearGradient } from "expo-linear-gradient";
import {
  Sun,
  Wind,
  Droplets,
  Thermometer,
  ScanFace,
  Smile,
  Package,
  ListChecks,
  ChevronRight,
  Sparkles,
} from "lucide-react-native";
import { Text } from "./ui/Text";
import { BriefArt } from "./home/art/BriefArt";
import { ProductTile } from "./routine/ProductTile";
import { useTheme } from "../src/theme/ThemeContext";
import { iconColors } from "../src/theme/iconColors";
import { aqiLevel, dayPart, humidityLevel, uvLevel, type Level, type Tone } from "../src/lib/briefLook";
import type { BriefConditions, BriefTipSource, RecommendationResponse } from "../src/api/recommendations";

type IconType = React.ComponentType<{ size?: number; color?: string; strokeWidth?: number }>;

const TIP_ICONS: Record<BriefTipSource, { Icon: IconType; color: string }> = {
  uv: { Icon: Sun, color: iconColors.amber },
  air: { Icon: Wind, color: iconColors.purple },
  humidity: { Icon: Droplets, color: iconColors.blue },
  temperature: { Icon: Thermometer, color: iconColors.morning },
  scan: { Icon: ScanFace, color: iconColors.pink },
  checkins: { Icon: Smile, color: iconColors.green },
  products: { Icon: Package, color: iconColors.teal },
  routine: { Icon: ListChecks, color: iconColors.evening },
};

const TONE_COLOR: Record<Tone, string> = {
  good: iconColors.green,
  ok: iconColors.amber,
  warn: iconColors.morning,
  bad: "#DC2626",
};

interface Stat {
  key: string;
  label: string;
  value: string;
  Icon: IconType;
  color: string;
  level?: Level;
  hint?: string;
}

function buildStats(c: BriefConditions): Stat[] {
  const stats: Stat[] = [];
  if (c.uvMax != null) {
    stats.push({ key: "uv", label: "UV peak", value: String(c.uvMax), Icon: Sun, color: iconColors.amber, level: uvLevel(c.uvMax) });
  }
  if (c.aqi != null) {
    stats.push({ key: "air", label: "Air quality", value: `AQI ${c.aqi}`, Icon: Wind, color: iconColors.purple, level: aqiLevel(c.aqi) });
  }
  if (c.humidity != null) {
    stats.push({ key: "hum", label: "Humidity", value: `${c.humidity}%`, Icon: Droplets, color: iconColors.blue, level: humidityLevel(c.humidity) });
  }
  if (c.temp != null) {
    stats.push({
      key: "temp",
      label: "Temperature",
      value: `${c.temp}°C`,
      Icon: Thermometer,
      color: iconColors.morning,
      ...(c.condition ? { hint: c.condition } : {}),
    });
  }
  return stats;
}

function StatTile({ stat, foreground, muted, card }: { stat: Stat; foreground: string; muted: string; card: string }) {
  const tone = stat.level ? TONE_COLOR[stat.level.tone] : stat.color;
  return (
    <View
      style={{
        width: "48%",
        flexGrow: 1,
        borderRadius: 20,
        padding: 12,
        backgroundColor: `${stat.color}14`,
        borderWidth: 1,
        borderColor: `${stat.color}2E`,
      }}
    >
      <View className="flex-row items-center gap-2">
        <View className="items-center justify-center rounded-xl" style={{ width: 32, height: 32, backgroundColor: card }}>
          <stat.Icon size={17} color={stat.color} strokeWidth={2.2} />
        </View>
        <Text style={{ color: muted, fontSize: 11.5, fontWeight: "700" }}>{stat.label}</Text>
      </View>
      <Text style={{ color: foreground, fontSize: 20, fontWeight: "800", marginTop: 8 }}>{stat.value}</Text>
      {stat.level ? (
        <View className="flex-row items-center gap-1.5 mt-1">
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: tone }} />
          <Text style={{ color: tone, fontSize: 12, fontWeight: "800" }}>{stat.level.label}</Text>
        </View>
      ) : stat.hint ? (
        <Text style={{ color: muted, fontSize: 12, marginTop: 4 }} numberOfLines={1}>
          {stat.hint}
        </Text>
      ) : null}
    </View>
  );
}

export function DailyBrief({ brief }: { brief: RecommendationResponse }) {
  const { theme } = useTheme();
  const router = useRouter();
  const { pick } = brief;
  const tips = brief.tips ?? [];
  const part = dayPart();
  const night = part === "night";
  const stats = brief.conditions ? buildStats(brief.conditions) : [];
  const dateText = new Date().toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });

  const heroText = night ? "#FFFFFF" : theme.foreground;
  const heroSub = night ? "rgba(255,255,255,0.78)" : theme.muted;

  const openPick = () => {
    if (!pick) return;
    if (pick.owned) router.push("/(main)/my-products");
    else if (pick.productId) router.push(`/(main)/product/${pick.productId}`);
  };

  return (
    <View>
      {/* Hero */}
      <LinearGradient
        colors={night ? ["#3B3A8C", "#6A68D4"] : [`${iconColors.amber}44`, `${iconColors.morning}22`, theme.card]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingHorizontal: 18, paddingTop: 18, paddingBottom: 16, flexDirection: "row", alignItems: "center" }}
      >
        <View className="flex-1 pr-2">
          <View className="flex-row items-center gap-1.5">
            <Text style={{ color: night ? "#FFE58A" : theme.primary, fontSize: 11.5, fontWeight: "800", letterSpacing: 1.2 }}>
              TODAY&apos;S BRIEF
            </Text>
            <Sparkles size={12} color={night ? "#FFE58A" : iconColors.amber} />
          </View>
          <Text style={{ color: heroSub, fontSize: 12, marginTop: 2 }}>{dateText}</Text>
          <Text accessibilityRole="header" style={{ color: heroText, fontSize: 21, fontWeight: "800", lineHeight: 27, marginTop: 8 }}>
            {brief.headline}
          </Text>
        </View>
        <BriefArt part={part} />
      </LinearGradient>

      <View style={{ padding: 16, gap: 14 }}>
        {stats.length > 0 ? (
          <View className="flex-row flex-wrap" style={{ gap: 10 }}>
            {stats.map((s) => (
              <StatTile key={s.key} stat={s} foreground={theme.foreground} muted={theme.muted} card={theme.card} />
            ))}
          </View>
        ) : null}

        {tips.map((tip, i) => {
          const { Icon, color } = TIP_ICONS[tip.source] ?? TIP_ICONS.products;
          return (
            <View
              key={`${tip.source}-${i}`}
              className="flex-row items-start"
              style={{ borderRadius: 20, padding: 12, backgroundColor: `${color}12`, borderWidth: 1, borderColor: `${color}26` }}
            >
              <View className="items-center justify-center rounded-2xl" style={{ width: 40, height: 40, backgroundColor: `${color}26` }}>
                <Icon size={20} color={color} strokeWidth={2.2} />
              </View>
              <View className="flex-1 ml-3">
                <Text style={{ color: theme.foreground, fontSize: 14.5, fontWeight: "800", lineHeight: 20 }}>{tip.title}</Text>
                <Text style={{ color: theme.muted, fontSize: 13, lineHeight: 19, marginTop: 2 }}>{tip.detail}</Text>
              </View>
            </View>
          );
        })}

        {pick ? (
          <Pressable onPress={openPick} accessibilityRole="button" accessibilityLabel={`${pick.name}. ${pick.reason}`}>
            {({ pressed }) => (
              <LinearGradient
                colors={[`${iconColors.teal}26`, `${iconColors.teal}0D`]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={{
                  borderRadius: 22,
                  padding: 14,
                  borderWidth: 1,
                  borderColor: `${iconColors.teal}40`,
                  flexDirection: "row",
                  alignItems: "center",
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                }}
              >
                <ProductTile category={pick.category} size={52} />
                <View className="flex-1 mx-3">
                  <Text style={{ color: iconColors.teal, fontSize: 11, fontWeight: "800", letterSpacing: 0.8 }}>
                    {pick.owned ? "USE WHAT YOU HAVE" : "PRODUCT PICK"}
                  </Text>
                  <Text style={{ color: theme.foreground, fontSize: 15, fontWeight: "800", marginTop: 2 }}>{pick.name}</Text>
                  {pick.brand || pick.price != null ? (
                    <Text style={{ color: theme.muted, fontSize: 12, marginTop: 1 }}>
                      {[pick.brand, pick.price != null ? `₹${pick.price}` : null].filter(Boolean).join(" · ")}
                    </Text>
                  ) : null}
                  <Text style={{ color: theme.muted, fontSize: 12.5, lineHeight: 18, marginTop: 4 }}>{pick.reason}</Text>
                </View>
                <ChevronRight size={18} color={theme.muted} />
              </LinearGradient>
            )}
          </Pressable>
        ) : null}

        {brief.summary ? (
          <Text style={{ color: theme.muted, fontSize: 12, lineHeight: 17 }}>{brief.summary}</Text>
        ) : null}
      </View>
    </View>
  );
}
