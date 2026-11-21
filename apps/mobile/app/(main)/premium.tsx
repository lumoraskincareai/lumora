import { useRouter } from "expo-router";
import { Check, ChevronLeft, Crown, Infinity as InfinityIcon, CloudUpload } from "lucide-react-native";
import React, { useEffect } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "../../components/ui/Text";
import { PremiumArt } from "../../components/premium/PremiumArt";
import { useAuthStore } from "../../src/store/useAuthStore";
import { useTheme } from "../../src/theme/ThemeContext";
import { getMyProfile } from "../../src/api/users";
import { iconColors } from "../../src/theme/iconColors";
import { FREE_ROUTINE_LIMIT, PREMIUM_BENEFITS, PREMIUM_PURCHASE_ENABLED } from "../../src/lib/premium";

const ICONS = { routines: InfinityIcon, photos: CloudUpload } as const;

export default function PremiumScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const isPremium = useAuthStore((s) => Boolean(s.user?.isPremium));
  const updateUser = useAuthStore((s) => s.updateUser);
  const gold = iconColors.amber;

  // Keep the badge honest: refresh the flag from the server when the screen opens.
  useEffect(() => {
    getMyProfile()
      .then((p) => updateUser({ isPremium: p.isPremium }))
      .catch(() => {});
  }, [updateUser]);

  const compare: { label: string; free: string; premium: string }[] = [
    { label: "Routines", free: String(FREE_ROUTINE_LIMIT), premium: "Unlimited" },
    { label: "Progress photos", free: "This device", premium: "Backed up" },
    { label: "Daily brief & scans", free: "Included", premium: "Included" },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 120 }} showsVerticalScrollIndicator={false}>
        <LinearGradient
          colors={["#F7B733", "#E8926F", theme.primary]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            paddingTop: insets.top + 12,
            paddingBottom: 28,
            paddingHorizontal: 20,
            borderBottomLeftRadius: 36,
            borderBottomRightRadius: 36,
            alignItems: "center",
          }}
        >
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Back"
            className="items-center justify-center rounded-full self-start"
            style={{ width: 42, height: 42, backgroundColor: "rgba(255,255,255,0.25)" }}
          >
            <ChevronLeft size={22} color="#fff" />
          </Pressable>

          <PremiumArt />
          <Text accessibilityRole="header" style={{ color: "#fff", fontSize: 30, fontWeight: "800", marginTop: 4 }}>
            Lumora Premium
          </Text>
          <Text style={{ color: "rgba(255,255,255,0.92)", fontSize: 14.5, lineHeight: 21, textAlign: "center", marginTop: 6, maxWidth: 300 }}>
            Build as many routines as you need and keep your progress photos safe.
          </Text>
          {isPremium ? (
            <View className="flex-row items-center gap-2 rounded-full px-4 mt-4" style={{ height: 38, backgroundColor: "#fff" }}>
              <Check size={16} color={iconColors.green} strokeWidth={3} />
              <Text style={{ color: "#1F2937", fontWeight: "800", fontSize: 13.5 }}>You&apos;re Premium</Text>
            </View>
          ) : null}
        </LinearGradient>

        <View style={{ paddingHorizontal: 16, gap: 16, marginTop: 20 }}>
          {/* Benefits */}
          {PREMIUM_BENEFITS.map((b) => {
            const Icon = ICONS[b.key];
            return (
              <View
                key={b.key}
                className="flex-row items-center"
                style={{ backgroundColor: theme.card, borderRadius: 24, borderWidth: 1, borderColor: theme.border, padding: 16 }}
              >
                <View className="items-center justify-center rounded-2xl" style={{ width: 52, height: 52, backgroundColor: `${gold}22` }}>
                  <Icon size={26} color={gold} />
                </View>
                <View className="flex-1 ml-4">
                  <Text style={{ color: theme.foreground, fontSize: 16, fontWeight: "800" }}>{b.title}</Text>
                  <Text style={{ color: theme.muted, fontSize: 13, lineHeight: 18, marginTop: 2 }}>{b.detail}</Text>
                </View>
              </View>
            );
          })}

          {/* Free vs Premium */}
          <View style={{ backgroundColor: theme.card, borderRadius: 24, borderWidth: 1, borderColor: theme.border, overflow: "hidden" }}>
            <View className="flex-row" style={{ padding: 14, backgroundColor: `${gold}14` }}>
              <Text style={{ flex: 1.3, color: theme.muted, fontSize: 12, fontWeight: "800" }}>COMPARE</Text>
              <Text style={{ flex: 1, color: theme.muted, fontSize: 12, fontWeight: "800", textAlign: "center" }}>FREE</Text>
              <View className="flex-row items-center justify-center gap-1" style={{ flex: 1 }}>
                <Crown size={12} color={gold} fill={gold} />
                <Text style={{ color: gold, fontSize: 12, fontWeight: "800" }}>PREMIUM</Text>
              </View>
            </View>
            {compare.map((row) => (
              <View
                key={row.label}
                className="flex-row items-center"
                style={{ padding: 14, borderTopWidth: 1, borderTopColor: theme.border }}
              >
                <Text style={{ flex: 1.3, color: theme.foreground, fontSize: 13.5, fontWeight: "700" }}>{row.label}</Text>
                <Text style={{ flex: 1, color: theme.muted, fontSize: 13, textAlign: "center" }}>{row.free}</Text>
                <Text style={{ flex: 1, color: theme.foreground, fontSize: 13, fontWeight: "800", textAlign: "center" }}>{row.premium}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Bottom bar */}
      {!isPremium ? (
        <View
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: theme.card,
            borderTopWidth: 1,
            borderTopColor: theme.border,
            padding: 16,
            paddingBottom: insets.bottom + 16,
          }}
        >
          {PREMIUM_PURCHASE_ENABLED ? null : (
            <Text style={{ color: theme.muted, fontSize: 12.5, textAlign: "center", marginBottom: 10 }}>
              Premium isn&apos;t open for purchase yet. We&apos;ll let you know here as soon as it is.
            </Text>
          )}
          <Pressable
            disabled={!PREMIUM_PURCHASE_ENABLED}
            accessibilityRole="button"
            accessibilityLabel={PREMIUM_PURCHASE_ENABLED ? "Go Premium" : "Premium coming soon"}
            accessibilityState={{ disabled: !PREMIUM_PURCHASE_ENABLED }}
            className="flex-row items-center justify-center gap-2 rounded-full"
            style={{ height: 54, backgroundColor: PREMIUM_PURCHASE_ENABLED ? gold : `${gold}55` }}
          >
            <Crown size={18} color={PREMIUM_PURCHASE_ENABLED ? "#fff" : gold} fill={PREMIUM_PURCHASE_ENABLED ? "#fff" : "transparent"} />
            <Text style={{ color: PREMIUM_PURCHASE_ENABLED ? "#fff" : "#B7790A", fontWeight: "800", fontSize: 15.5 }}>
              {PREMIUM_PURCHASE_ENABLED ? "Go Premium" : "Coming soon"}
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
