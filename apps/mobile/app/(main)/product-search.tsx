import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { ChevronLeft, Layers, Search, Sparkles } from "lucide-react-native";
import React, { useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import Toast from "react-native-toast-message";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text, TextInput } from "../../components/ui/Text";
import { importProduct, matchProducts, ProductMatch } from "../../src/api/products";
import { useTheme } from "../../src/theme/ThemeContext";

// Search every product we can reach: our catalog first, then Open Beauty Facts. Products found
// there are saved to the catalog when opened, so they get the same page (and "Add to routine").
export default function ProductSearchScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const [query, setQuery] = useState("");
  const [searchedFor, setSearchedFor] = useState<string | null>(null);
  const [results, setResults] = useState<ProductMatch[]>([]);
  const [searching, setSearching] = useState(false);
  const [openingKey, setOpeningKey] = useState<string | null>(null);

  const submit = async () => {
    const q = query.trim();
    if (q.length < 2 || searching) return;
    setSearching(true);
    try {
      const res = await matchProducts({ query: q });
      setResults(res.matches);
      setSearchedFor(q);
    } catch (err: any) {
      Toast.show({ type: "error", text1: err.message || "Search failed" });
    } finally {
      setSearching(false);
    }
  };

  const open = async (m: ProductMatch) => {
    if (m.productId) {
      router.push(`/(main)/product/${m.productId}`);
      return;
    }
    if (!m.barcode) return;
    const key = m.barcode;
    setOpeningKey(key);
    try {
      const saved = await importProduct(m.barcode);
      router.push(`/(main)/product/${saved.id}`);
    } catch (err: any) {
      Toast.show({ type: "error", text1: err.message || "Couldn't open this product" });
    } finally {
      setOpeningKey(null);
    }
  };

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={{ padding: 16, paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32 }}
      keyboardShouldPersistTaps="handled"
    >
      <View className="flex-row items-center mb-4">
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          className="items-center justify-center rounded-full"
          style={{ width: 42, height: 42, backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }}
        >
          <ChevronLeft size={22} color={theme.foreground} />
        </Pressable>
        <Text accessibilityRole="header" style={{ color: theme.foreground, fontSize: 24, fontWeight: "800", marginLeft: 14 }}>
          Find a product
        </Text>
      </View>

      <View
        className="flex-row items-center rounded-2xl px-3"
        style={{ backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }}
      >
        <Search size={18} color={theme.muted} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={submit}
          placeholder="Brand and product name"
          placeholderTextColor={theme.muted}
          returnKeyType="search"
          autoFocus
          className="flex-1 py-3 px-2 text-sm"
          style={{ color: theme.foreground }}
        />
        {searching ? (
          <ActivityIndicator color={theme.primary} size="small" />
        ) : (
          <Pressable onPress={submit} hitSlop={8} accessibilityRole="button">
            <Text className="text-sm font-semibold" style={{ color: theme.primary }}>
              Search
            </Text>
          </Pressable>
        )}
      </View>

      {results.map((m) => {
        const key = `${m.source}-${m.productId ?? m.barcode}`;
        const meta = [m.brand, m.category].filter(Boolean).join(" · ");
        return (
          <Pressable
            key={key}
            onPress={() => open(m)}
            disabled={openingKey !== null}
            accessibilityRole="button"
            className="flex-row items-center gap-3 rounded-2xl p-3 mt-3"
            style={{ backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }}
          >
            <View
              className="rounded-xl items-center justify-center overflow-hidden"
              style={{ width: 52, height: 60, backgroundColor: theme.background }}
            >
              {m.imageUrl ? (
                <Image source={{ uri: m.imageUrl }} style={{ width: "100%", height: "100%" }} contentFit="contain" />
              ) : (
                <Layers size={20} color={theme.muted} />
              )}
            </View>
            <View className="flex-1">
              {meta ? (
                <Text className="text-xs capitalize" numberOfLines={1} style={{ color: theme.muted }}>
                  {meta}
                </Text>
              ) : null}
              <Text className="text-sm font-semibold" numberOfLines={2} style={{ color: theme.foreground }}>
                {m.name}
              </Text>
              <Text className="text-xs mt-0.5" style={{ color: theme.muted }}>
                {m.source === "catalog"
                  ? m.reviewCount
                    ? `${m.avgRating?.toFixed(1)} · ${m.reviewCount} reviews`
                    : "No reviews yet"
                  : "From Open Beauty Facts"}
              </Text>
            </View>
            {openingKey === m.barcode ? <ActivityIndicator size="small" color={theme.primary} /> : null}
          </Pressable>
        );
      })}

      {searchedFor !== null ? (
        <View className="mt-5 items-center">
          <Text className="text-sm text-center" style={{ color: theme.muted }}>
            {results.length ? "Not the right one?" : `Nothing found for "${searchedFor}".`}
          </Text>
          <Pressable
            onPress={() => router.push(`/(main)/product-check?q=${encodeURIComponent(searchedFor)}`)}
            accessibilityRole="button"
            className="flex-row items-center gap-2 rounded-full px-4 py-3 mt-3"
            style={{ backgroundColor: theme.primary }}
          >
            <Sparkles size={16} color="#fff" />
            <Text className="text-white text-sm font-semibold">Ask AI to identify it</Text>
          </Pressable>
        </View>
      ) : null}
    </ScrollView>
  );
}
