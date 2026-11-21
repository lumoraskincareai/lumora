import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, Moon, PenLine, Plus, Sun, X } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Modal, Pressable, ScrollView, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Toast from "react-native-toast-message";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "../../components/ui/Text";
import { AuthField } from "../../components/auth/AuthField";
import { ProductTile } from "../../components/routine/ProductTile";
import { LimitCard } from "../../components/routine/LimitCard";
import { RoutineArt } from "../../components/home/art/RoutineArt";
import { getProduct, getProducts, Product } from "../../src/api/products";
import { getMyProducts } from "../../src/api/userProducts";
import { createRoutine, getRoutineLimits, isRoutineLimitError } from "../../src/api/routines";
import { useTheme } from "../../src/theme/ThemeContext";
import { iconColors } from "../../src/theme/iconColors";
import { routineQuota, type RoutineQuota } from "../../src/lib/premium";

type Period = "morning" | "evening";

export default function RoutineBuilderScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const params = useLocalSearchParams<{ time?: string; productId?: string }>();

  const [name, setName] = useState("");
  const [timeOfDay, setTimeOfDay] = useState<Period>(params.time === "evening" ? "evening" : "morning");
  const [selectedProducts, setSelectedProducts] = useState<Product[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerSource, setPickerSource] = useState<"mine" | "catalog">("mine");
  const [myProducts, setMyProducts] = useState<Product[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [quota, setQuota] = useState<RoutineQuota | null>(null);

  // Opened from a product page: start the routine with that product already in it.
  useEffect(() => {
    if (!params.productId) return;
    getProduct(params.productId)
      .then((p) => setSelectedProducts((prev) => (prev.some((x) => x.id === p.id) ? prev : [p, ...prev])))
      .catch(() => {});
  }, [params.productId]);

  // Free accounts that already have all their routines see the limit screen instead of the form.
  // If the check fails the form still opens, because the server enforces the limit anyway.
  useEffect(() => {
    getRoutineLimits()
      .then((l) => setQuota(routineQuota(l)))
      .catch(() => setQuota(routineQuota(null)));
  }, []);

  useEffect(() => {
    if (!pickerOpen) return;
    setLoadingProducts(true);
    if (pickerSource === "mine") {
      getMyProducts()
        .then((mine) =>
          setMyProducts(
            mine
              .filter((up) => up.product)
              .map((up) => ({
                id: up.product!.id,
                name: up.product!.name,
                brand: up.product!.brand,
                category: up.product!.category,
                ingredients: [],
                price: 0,
                imageUrl: null,
              })),
          ),
        )
        .catch(() => setMyProducts([]))
        .finally(() => setLoadingProducts(false));
    } else {
      getProducts()
        .then(setProducts)
        .catch(() => setProducts([]))
        .finally(() => setLoadingProducts(false));
    }
  }, [pickerOpen, pickerSource]);

  const pickerItems = pickerSource === "mine" ? myProducts : products;

  const addProduct = (product: Product) => {
    if (!selectedProducts.find((p) => p.id === product.id)) {
      setSelectedProducts((prev) => [...prev, product]);
    }
    setPickerOpen(false);
  };

  const removeProduct = (id: string) => {
    setSelectedProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleSubmit = async () => {
    if (!name.trim() || selectedProducts.length === 0) {
      Toast.show({ type: "error", text1: "Add a name and at least one product" });
      return;
    }
    setSubmitting(true);
    try {
      await createRoutine({
        name: name.trim(),
        timeOfDay,
        productIds: selectedProducts.map((p) => p.id),
      });
      Toast.show({ type: "success", text1: "Routine created!" });
      router.back();
    } catch (err: any) {
      if (isRoutineLimitError(err)) {
        // Someone else's device may have used the last free slot. Go to Premium instead of a dead end.
        router.replace("/(main)/premium");
        return;
      }
      Toast.show({ type: "error", text1: err.message || "Could not create routine" });
    } finally {
      setSubmitting(false);
    }
  };

  const canSave = name.trim().length > 0 && selectedProducts.length > 0 && !submitting;

  const Header = (
    <View className="flex-row items-center mb-5">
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
        New routine
      </Text>
    </View>
  );

  // Limit reached: explain and lead to Premium instead of showing a form that cannot be saved.
  if (quota?.atLimit && quota.limit !== null) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background, paddingTop: insets.top + 12, paddingHorizontal: 16 }}>
        {Header}
        <View
          className="items-center"
          style={{ backgroundColor: theme.card, borderRadius: 28, borderWidth: 1, borderColor: theme.border, padding: 24 }}
        >
          <RoutineArt green={iconColors.green} />
          <Text style={{ color: theme.foreground, fontSize: 20, fontWeight: "800", marginTop: 12, textAlign: "center" }}>
            Routine limit reached
          </Text>
          <Text style={{ color: theme.muted, fontSize: 13.5, lineHeight: 20, textAlign: "center", marginTop: 6 }}>
            Free accounts can have {quota.limit} routines. Delete one, or go Premium to add as many as you like.
          </Text>
        </View>
        <View className="mt-4">
          <LimitCard theme={theme} limit={quota.limit} onUpgrade={() => router.replace("/(main)/premium")} />
        </View>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <LinearGradient
        colors={[theme.primaryLight, theme.background]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        pointerEvents="none"
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 240 }}
      />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 24 }}
      >
        {Header}

        <AuthField
          label="Routine name"
          icon={PenLine}
          placeholder="e.g. Glow morning routine"
          value={name}
          onChangeText={setName}
          maxLength={60}
          returnKeyType="done"
        />

        {/* When */}
        <Text style={{ color: theme.foreground, fontSize: 13.5, fontWeight: "700", marginTop: 20, marginBottom: 8 }}>When do you use it?</Text>
        <View className="flex-row gap-3" accessibilityRole="radiogroup">
          {(["morning", "evening"] as Period[]).map((p) => {
            const active = timeOfDay === p;
            const color = p === "morning" ? iconColors.morning : iconColors.evening;
            const Icon = p === "morning" ? Sun : Moon;
            return (
              <Pressable
                key={p}
                onPress={() => setTimeOfDay(p)}
                accessibilityRole="radio"
                accessibilityState={{ checked: active }}
                accessibilityLabel={p === "morning" ? "Morning" : "Evening"}
                className="flex-1 items-center rounded-3xl py-4"
                style={{
                  backgroundColor: active ? color : theme.card,
                  borderWidth: 1.5,
                  borderColor: active ? color : theme.border,
                }}
              >
                <Icon size={26} color={active ? "#fff" : color} />
                <Text style={{ color: active ? "#fff" : theme.foreground, fontWeight: "800", fontSize: 14, marginTop: 6 }}>
                  {p === "morning" ? "Morning" : "Evening"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Steps */}
        <View className="flex-row items-center justify-between mt-6 mb-2">
          <Text style={{ color: theme.foreground, fontSize: 13.5, fontWeight: "700" }}>Steps</Text>
          {selectedProducts.length > 0 ? (
            <Text style={{ color: theme.muted, fontSize: 12.5 }}>{selectedProducts.length} added</Text>
          ) : null}
        </View>

        {selectedProducts.map((product, index) => (
          <View
            key={product.id}
            className="flex-row items-center mb-2.5"
            style={{ backgroundColor: theme.card, borderRadius: 20, borderWidth: 1, borderColor: theme.border, padding: 12 }}
          >
            <ProductTile category={product.category} size={42} />
            <View className="flex-1 mx-3">
              <Text numberOfLines={1} style={{ color: theme.muted, fontSize: 11, fontWeight: "700", textTransform: "uppercase" }}>
                {index + 1}. {product.brand}
              </Text>
              <Text numberOfLines={2} style={{ color: theme.foreground, fontSize: 14, fontWeight: "700" }}>
                {product.name}
              </Text>
            </View>
            <Pressable
              onPress={() => removeProduct(product.id)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={`Remove ${product.name}`}
              className="items-center justify-center rounded-full"
              style={{ width: 34, height: 34, backgroundColor: theme.background }}
            >
              <X size={16} color={theme.muted} />
            </Pressable>
          </View>
        ))}

        <Pressable
          onPress={() => setPickerOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Add a product"
          className="flex-row items-center justify-center gap-2 rounded-full"
          style={{ height: 50, borderWidth: 1.5, borderStyle: "dashed", borderColor: theme.primary, backgroundColor: `${theme.primary}0D` }}
        >
          <Plus size={18} color={theme.primary} />
          <Text style={{ color: theme.primary, fontWeight: "800", fontSize: 14 }}>
            {selectedProducts.length === 0 ? "Add your first product" : "Add a product"}
          </Text>
        </Pressable>
      </ScrollView>

      {/* Save bar */}
      <View
        style={{
          backgroundColor: theme.card,
          borderTopWidth: 1,
          borderTopColor: theme.border,
          padding: 16,
          paddingBottom: insets.bottom + 16,
        }}
      >
        <Pressable
          onPress={handleSubmit}
          disabled={!canSave}
          accessibilityRole="button"
          accessibilityLabel="Save routine"
          accessibilityState={{ disabled: !canSave, busy: submitting }}
          className="flex-row items-center justify-center gap-2 rounded-full"
          style={{ height: 54, backgroundColor: canSave ? theme.primary : theme.primaryLight }}
        >
          {submitting ? <ActivityIndicator size="small" color={theme.primary} /> : null}
          <Text style={{ color: canSave ? "#fff" : theme.primary, fontWeight: "800", fontSize: 15.5 }}>
            {submitting ? "Saving..." : "Save routine"}
          </Text>
        </Pressable>
      </View>

      {/* Product picker */}
      <Modal visible={pickerOpen} animationType="slide" transparent onRequestClose={() => setPickerOpen(false)}>
        <View className="flex-1 justify-end" style={{ backgroundColor: "rgba(0,0,0,0.45)" }}>
          <View
            style={{
              backgroundColor: theme.background,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              padding: 20,
              paddingBottom: insets.bottom + 16,
              minHeight: 360,
              maxHeight: "78%",
            }}
          >
            <View className="flex-row items-center justify-between mb-4">
              <Text style={{ color: theme.foreground, fontSize: 18, fontWeight: "800" }}>Choose a product</Text>
              <Pressable
                onPress={() => setPickerOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Close"
                className="items-center justify-center rounded-full"
                style={{ width: 36, height: 36, backgroundColor: theme.card }}
              >
                <X size={18} color={theme.muted} />
              </Pressable>
            </View>

            <View className="flex-row rounded-full p-1 mb-3" style={{ backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }}>
              {([
                ["mine", "My products"],
                ["catalog", "All products"],
              ] as const).map(([key, label]) => {
                const active = pickerSource === key;
                return (
                  <Pressable
                    key={key}
                    onPress={() => setPickerSource(key)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    className="flex-1 items-center justify-center rounded-full"
                    style={{ height: 38, backgroundColor: active ? theme.primary : "transparent" }}
                  >
                    <Text style={{ color: active ? "#fff" : theme.muted, fontWeight: "800", fontSize: 13 }}>{label}</Text>
                  </Pressable>
                );
              })}
            </View>

            {loadingProducts ? (
              <View style={{ alignItems: "center", justifyContent: "center", paddingVertical: 60 }}>
                <ActivityIndicator color={theme.primary} size="large" />
                <Text style={{ color: theme.muted, fontSize: 14, marginTop: 12 }}>Loading products...</Text>
              </View>
            ) : pickerItems.length === 0 ? (
              <View style={{ paddingVertical: 40, alignItems: "center" }}>
                <Text style={{ color: theme.muted, fontSize: 14, textAlign: "center" }}>
                  {pickerSource === "mine" ? "You haven't added any products to your shelf yet." : "No products found."}
                </Text>
                {pickerSource === "mine" && (
                  <Pressable onPress={() => setPickerSource("catalog")} className="mt-3">
                    <Text style={{ color: theme.primary, fontSize: 13, fontWeight: "700" }}>Browse the full catalog instead</Text>
                  </Pressable>
                )}
              </View>
            ) : (
              <ScrollView>
                {pickerItems.map((product) => {
                  const picked = selectedProducts.some((p) => p.id === product.id);
                  return (
                    <Pressable
                      key={product.id}
                      onPress={() => addProduct(product)}
                      accessibilityRole="button"
                      accessibilityLabel={`Add ${product.name}`}
                      className="flex-row items-center py-3"
                      style={{ borderBottomWidth: 1, borderBottomColor: theme.border, opacity: picked ? 0.5 : 1 }}
                    >
                      <ProductTile category={product.category} size={44} />
                      <View className="flex-1 mx-3">
                        <Text numberOfLines={1} style={{ color: theme.muted, fontSize: 11, fontWeight: "700", textTransform: "uppercase" }}>
                          {product.brand}
                        </Text>
                        <Text numberOfLines={2} style={{ color: theme.foreground, fontSize: 14, fontWeight: "700" }}>
                          {product.name}
                        </Text>
                        <Text style={{ color: theme.muted, fontSize: 12, textTransform: "capitalize", marginTop: 1 }}>{product.category}</Text>
                      </View>
                      <Plus size={18} color={theme.primary} />
                    </Pressable>
                  );
                })}
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}
