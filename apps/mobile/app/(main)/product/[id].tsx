import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, ListPlus, PackagePlus, Star } from "lucide-react-native";
import { Image } from "expo-image";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { Text } from "../../../components/ui/Text";
import { Card } from "../../../components/ui/Card";
import { ProductVerdict } from "../../../components/ProductVerdict";
import { RoutinePickerSheet } from "../../../components/RoutinePickerSheet";
import { useScanStore } from "../../../src/store/useScanStore";
import { getProduct, getProductVerdict, Product, Verdict } from "../../../src/api/products";
import { useTheme } from "../../../src/theme/ThemeContext";


export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [rating, setRating] = useState<{ count: number; avg: number | null }>({ count: 0, avg: null });
  const [pickerOpen, setPickerOpen] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    getProduct(id)
      .then(setProduct)
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
    // The verdict is extra: if it fails, the page still shows the product.
    getProductVerdict(id)
      .then((res) => {
        setVerdict(res.verdict);
        setRating({ count: res.reviewCount, avg: res.avgRating });
      })
      .catch(() => setVerdict(null));
  }, [id]);

  if (loading) {
    return (
      <View className="flex-1 bg-background items-center justify-center">
        <ActivityIndicator color="#E8896F" />
      </View>
    );
  }

  if (!product) {
    return (
      <View className="flex-1 bg-background items-center justify-center p-6">
        <Text className="text-muted-foreground">Product not found.</Text>
      </View>
    );
  }

  // Same handoff the scanner uses: Add product opens with this product preselected.
  const addToShelf = () => {
    useScanStore.getState().setScannedProduct(product);
    router.push("/(main)/add-my-product");
  };

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="p-4 pb-10"
       style={{ backgroundColor: theme.background }}
    >
      <Pressable
        onPress={() => router.back()}
        className="flex-row items-center gap-1 mb-4"
      >
        <ChevronLeft size={18} color="#8A7A72" />
        <Text className="text-sm text-muted-foreground">Back</Text>
      </Pressable>

      {product.imageUrl ? (
        <Image
          source={{ uri: product.imageUrl }}
          style={{ width: "100%", height: 200, borderRadius: 16, marginBottom: 16 }}
          contentFit="contain"
        />
      ) : null}

      <Text className="text-[14px] text-muted-foreground uppercase">
        {product.brand}
      </Text>
      <Text className="text-2xl font-bold text-foreground mt-1">
        {product.name}
      </Text>
      <Text className="text-sm text-muted-foreground mt-1 capitalize">
        {product.category}
      </Text>
      {product.price > 0 ? (
        <Text className="text-xl font-semibold text-primary mt-3">
          ₹{product.price}
        </Text>
      ) : null}

      {rating.count > 0 && rating.avg != null ? (
        <View className="flex-row items-center gap-1 mt-2">
          <Star size={14} color="#E8A838" fill="#E8A838" />
          <Text className="text-sm text-muted-foreground">
            {rating.avg.toFixed(1)} · {rating.count} {rating.count === 1 ? "review" : "reviews"}
          </Text>
        </View>
      ) : null}

      <View className="flex-row gap-3 mt-4">
        <Pressable
          onPress={() => setPickerOpen(true)}
          accessibilityRole="button"
          className="flex-1 flex-row items-center justify-center gap-2 rounded-xl py-3"
          style={{ backgroundColor: theme.primary }}
        >
          <ListPlus size={16} color="#fff" />
          <Text className="text-white text-sm font-medium">Add to routine</Text>
        </Pressable>
        <Pressable
          onPress={addToShelf}
          accessibilityRole="button"
          className="flex-1 flex-row items-center justify-center gap-2 rounded-xl py-3"
          style={{ borderWidth: 1, borderColor: theme.border, backgroundColor: theme.card }}
        >
          <PackagePlus size={16} color={theme.foreground} />
          <Text className="text-sm font-medium" style={{ color: theme.foreground }}>I bought it</Text>
        </Pressable>
      </View>
      <Pressable
        onPress={() => router.push(`/(main)/share-review?productId=${product.id}`)}
        accessibilityRole="link"
        className="mt-3 self-start"
      >
        <Text className="text-sm font-medium underline" style={{ color: theme.primary }}>
          Write a review
        </Text>
      </Pressable>

      {verdict ? (
        <View className="mt-5">
          <ProductVerdict verdict={verdict} />
        </View>
      ) : null}

      <Card className="p-4 mt-5">
        <Text className="text-sm font-semibold text-foreground mb-2">
          Key Ingredients
        </Text>
        <View className="flex-row flex-wrap">
          {product.ingredients.map((ing) => (
            <View
              key={ing}
              className="bg-primary/10 border border-primary/30 rounded-full px-3 py-1.5 mr-2 mb-2"
            >
              <Text className="text-xs text-primary font-medium capitalize">
                {ing}
              </Text>
            </View>
          ))}
        </View>
      </Card>
      <RoutinePickerSheet
        theme={theme}
        visible={pickerOpen}
        productId={product.id}
        onClose={() => setPickerOpen(false)}
        onNewRoutine={() => {
          setPickerOpen(false);
          router.push(`/(main)/routine-builder?productId=${product.id}`);
        }}
      />
    </ScrollView>
  );
}
