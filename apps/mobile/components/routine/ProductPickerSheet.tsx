import React, { useEffect, useState } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, View } from "react-native";
import { Plus, Search, X } from "lucide-react-native";
import Toast from "react-native-toast-message";
import { Text, TextInput } from "../ui/Text";
import { ProductTile } from "./ProductTile";
import { importProduct, matchProducts, type Product, type ProductMatch } from "../../src/api/products";
import { getMyProducts } from "../../src/api/userProducts";
import { matchesSlot, rankForSlot, type Slot } from "../../src/lib/routineTemplates";
import type { Palette } from "../../src/theme/palettes";

type Tab = "mine" | "search";

/**
 * Pick a product for one routine step. Two clear options: "My products" (your shelf, likely matches
 * for the step first) or "Search all" (the catalog and Open Beauty Facts, with photos). A product
 * found by search is saved to the catalog before it is returned, because a step needs a catalog product.
 */
export function ProductPickerSheet({
  theme,
  visible,
  slot,
  excludeIds,
  bottomInset,
  onPick,
  onClose,
}: {
  theme: Palette;
  visible: boolean;
  /** The kind of product being chosen (e.g. Cleanser), or null for any product. */
  slot: Slot | null;
  /** Products already in the routine: shown but not pickable again. */
  excludeIds: string[];
  bottomInset: number;
  onPick: (product: Product) => void;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<Tab>("mine");
  const [shelf, setShelf] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [shelfError, setShelfError] = useState(false);
  const [shelfTry, setShelfTry] = useState(0);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ProductMatch[] | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [importingKey, setImportingKey] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setTab("mine");
    setLoading(true);
    setShelfError(false);
    getMyProducts()
      .then((mine) => {
        setShelf(
          mine
            .filter((up) => up.product)
            .map((up) => ({
              id: up.product!.id,
              name: up.product!.name,
              brand: up.product!.brand,
              category: up.product!.category,
              ingredients: [],
              price: 0,
              imageUrl: up.product!.imageUrl ?? null,
            })),
        );
        // An empty shelf has nothing to show, so go straight to search.
        if (mine.length === 0) setTab("search");
      })
      .catch(() => setShelfError(true))
      .finally(() => setLoading(false));
  }, [visible, shelfTry]);

  const reset = () => {
    setQuery("");
    setResults(null);
    setSearchError(null);
  };

  const close = () => {
    reset();
    onClose();
  };

  const pick = (product: Product) => {
    reset();
    onPick(product);
  };

  const runSearch = async () => {
    const q = query.trim();
    if (q.length < 2 || searching) return;
    setSearching(true);
    setSearchError(null);
    try {
      const res = await matchProducts({ query: q });
      setResults(rankForSlot(res.matches, slot, (m) => m));
    } catch (err: any) {
      setSearchError(err.message || "Search failed");
    } finally {
      setSearching(false);
    }
  };

  const pickMatch = async (m: ProductMatch) => {
    if (m.productId) {
      pick({
        id: m.productId,
        name: m.name,
        brand: m.brand,
        category: m.category ?? "other",
        ingredients: [],
        price: m.price ?? 0,
        imageUrl: m.imageUrl,
      });
      return;
    }
    if (!m.barcode || importingKey) return;
    setImportingKey(m.barcode);
    try {
      pick(await importProduct(m.barcode));
    } catch (err: any) {
      Toast.show({ type: "error", text1: err.message || "Couldn't add this product" });
    } finally {
      setImportingKey(null);
    }
  };

  const ranked = rankForSlot(shelf, slot, (p) => p);
  const likelyCount = slot ? shelf.filter((p) => matchesSlot(slot, p)).length : 0;
  const label = slot?.label.toLowerCase();

  const row = (
    p: { id: string | null; name: string; brand: string; category: string | null; imageUrl: string | null },
    key: string,
    sub: string,
    onPress: () => void,
    busy = false,
  ) => {
    const used = p.id !== null && excludeIds.includes(p.id);
    return (
      <Pressable
        key={key}
        onPress={onPress}
        disabled={used}
        accessibilityRole="button"
        accessibilityLabel={`Choose ${p.name}`}
        className="flex-row items-center py-3"
        style={{ borderBottomWidth: 1, borderBottomColor: theme.border, opacity: used ? 0.5 : 1 }}
      >
        <ProductTile category={p.category} name={p.name} imageUrl={p.imageUrl} size={52} />
        <View className="flex-1 mx-3">
          <Text numberOfLines={1} style={{ color: theme.muted, fontSize: 11, fontWeight: "700", textTransform: "uppercase" }}>
            {p.brand}
          </Text>
          <Text numberOfLines={2} style={{ color: theme.foreground, fontSize: 14, fontWeight: "700" }}>
            {p.name}
          </Text>
          <Text style={{ color: theme.muted, fontSize: 12, marginTop: 1 }}>{used ? "Already in this routine" : sub}</Text>
        </View>
        {busy ? <ActivityIndicator size="small" color={theme.primary} /> : <Plus size={18} color={theme.primary} />}
      </Pressable>
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={close}>
      <View className="flex-1 justify-end" style={{ backgroundColor: "rgba(0,0,0,0.45)" }}>
        <View
          style={{
            backgroundColor: theme.background,
            borderTopLeftRadius: 28,
            borderTopRightRadius: 28,
            padding: 20,
            paddingBottom: bottomInset + 16,
            minHeight: 420,
            maxHeight: "86%",
          }}
        >
          <View className="flex-row items-center justify-between mb-1">
            <Text style={{ color: theme.foreground, fontSize: 18, fontWeight: "800" }}>
              {slot ? `Choose a ${label}` : "Choose a product"}
            </Text>
            <Pressable
              onPress={close}
              accessibilityRole="button"
              accessibilityLabel="Close"
              className="items-center justify-center rounded-full"
              style={{ width: 36, height: 36, backgroundColor: theme.card }}
            >
              <X size={18} color={theme.muted} />
            </Pressable>
          </View>
          {slot ? <Text style={{ color: theme.muted, fontSize: 13, marginBottom: 12 }}>{slot.tip}</Text> : <View style={{ height: 12 }} />}

          <View className="flex-row rounded-full p-1 mb-3" style={{ backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }}>
            {(
              [
                ["mine", "My products"],
                ["search", "Search all"],
              ] as const
            ).map(([key, text]) => {
              const active = tab === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => setTab(key)}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: active }}
                  className="flex-1 items-center justify-center rounded-full"
                  style={{ height: 38, backgroundColor: active ? theme.primary : "transparent" }}
                >
                  <Text style={{ color: active ? "#fff" : theme.muted, fontWeight: "800", fontSize: 13 }}>{text}</Text>
                </Pressable>
              );
            })}
          </View>

          {tab === "mine" ? (
            loading ? (
              <View style={{ alignItems: "center", justifyContent: "center", paddingVertical: 60 }}>
                <ActivityIndicator color={theme.primary} size="large" />
                <Text style={{ color: theme.muted, fontSize: 14, marginTop: 12 }}>Loading your products...</Text>
              </View>
            ) : shelfError ? (
              <View style={{ paddingVertical: 30, alignItems: "center" }}>
                <Text style={{ color: theme.muted, fontSize: 14, textAlign: "center" }}>Couldn&apos;t load your products.</Text>
                <Pressable onPress={() => setShelfTry((n) => n + 1)} accessibilityRole="button" className="mt-3">
                  <Text style={{ color: theme.primary, fontSize: 13.5, fontWeight: "700" }}>Try again</Text>
                </Pressable>
              </View>
            ) : (
              <ScrollView keyboardShouldPersistTaps="handled">
                {slot && likelyCount > 0 ? (
                  <Text style={{ color: theme.muted, fontSize: 12, fontWeight: "700", marginBottom: 4 }}>
                    {slot.label.toUpperCase()} FIRST
                  </Text>
                ) : null}
                {ranked.map((p) =>
                  row(p, p.id, slot && matchesSlot(slot, p) ? `Looks like a ${label}` : p.category, () => pick(p)),
                )}
                <Pressable onPress={() => setTab("search")} accessibilityRole="button" className="items-center py-4">
                  <Text style={{ color: theme.primary, fontSize: 13.5, fontWeight: "700" }}>
                    {ranked.length === 0 ? `Nothing on your shelf yet. Search for a ${label ?? "product"}` : "Can't find it? Search all products"}
                  </Text>
                </Pressable>
              </ScrollView>
            )
          ) : (
            <>
              <View
                className="flex-row items-center rounded-2xl px-3 mb-2"
                style={{ backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }}
              >
                <Search size={18} color={theme.muted} />
                <TextInput
                  value={query}
                  onChangeText={(t) => {
                    setQuery(t);
                    if (!t.trim()) {
                      setResults(null);
                      setSearchError(null);
                    }
                  }}
                  onSubmitEditing={runSearch}
                  placeholder={slot ? `Search for a ${label}` : "Search by brand or name"}
                  placeholderTextColor={theme.muted}
                  returnKeyType="search"
                  autoFocus
                  className="flex-1 py-3 px-2 text-sm"
                  style={{ color: theme.foreground }}
                />
                {searching ? (
                  <ActivityIndicator color={theme.primary} size="small" />
                ) : (
                  <Pressable onPress={runSearch} hitSlop={8} accessibilityRole="button">
                    <Text style={{ color: theme.primary, fontSize: 13.5, fontWeight: "700" }}>Search</Text>
                  </Pressable>
                )}
              </View>

              {searchError ? (
                <Text style={{ color: theme.muted, fontSize: 14, textAlign: "center", paddingVertical: 30 }}>{searchError}</Text>
              ) : results === null ? (
                <Text style={{ color: theme.muted, fontSize: 13.5, textAlign: "center", paddingVertical: 30 }}>
                  Search the Lumora catalog and Open Beauty Facts. Anything you pick is saved to your shelf too.
                </Text>
              ) : results.length === 0 ? (
                <Text style={{ color: theme.muted, fontSize: 14, textAlign: "center", paddingVertical: 30 }}>
                  Nothing found for &quot;{query.trim()}&quot;. Try the brand and the product name.
                </Text>
              ) : (
                <ScrollView keyboardShouldPersistTaps="handled">
                  {results.map((m) =>
                    row(
                      { id: m.productId, name: m.name, brand: m.brand, category: m.category, imageUrl: m.imageUrl },
                      `${m.source}-${m.productId ?? m.barcode}`,
                      m.source === "catalog" ? "In the Lumora catalog" : "From Open Beauty Facts",
                      () => pickMatch(m),
                      importingKey !== null && importingKey === m.barcode,
                    ),
                  )}
                </ScrollView>
              )}
            </>
          )}
        </View>
      </View>
    </Modal>
  );
}
