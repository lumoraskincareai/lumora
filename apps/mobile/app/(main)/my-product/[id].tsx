import { useLocalSearchParams, useRouter } from "expo-router";
import { ChevronLeft, PackageCheck, Trash2 } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import Toast from "react-native-toast-message";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "../../../components/ui/Text";
import { Card } from "../../../components/ui/Card";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { ProductTile } from "../../../components/routine/ProductTile";
import { DateField } from "../../../components/shelf/DateField";
import { PurchaseFields } from "../../../components/shelf/PurchaseFields";
import { SizeFields } from "../../../components/shelf/SizeFields";
import { getMyProducts, removeMyProduct, updateMyProduct, type UserProduct } from "../../../src/api/userProducts";
import { useTheme } from "../../../src/theme/ThemeContext";
import {
  DEFAULT_CURRENCY,
  LEFT_CHOICES,
  UNITS,
  amountForPercent,
  costPerUnitText,
  formatDate,
  formatMoney,
  formatSize,
  futureDatePresets,
  pastDatePresets,
  percentLeft,
  type Unit,
} from "../../../src/lib/shelfDetails";

const asUnit = (u?: string | null): Unit => (UNITS.find((x) => x === u) ?? "ml") as Unit;

// Everything recorded about one product on your shelf, editable in one place.
export default function MyProductScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  const [item, setItem] = useState<UserProduct | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const [price, setPrice] = useState("");
  const [currency, setCurrency] = useState(DEFAULT_CURRENCY);
  const [place, setPlace] = useState("");
  const [boughtAt, setBoughtAt] = useState<string | null>(null);
  const [total, setTotal] = useState("");
  const [unit, setUnit] = useState<Unit>("ml");
  const [left, setLeft] = useState<number | null>(null);
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    getMyProducts()
      .then((all) => {
        const found = all.find((i) => i.id === id) ?? null;
        setItem(found);
        if (!found) return;
        setPrice(found.purchasePrice != null ? String(found.purchasePrice) : "");
        setCurrency(found.purchaseCurrency || DEFAULT_CURRENCY);
        setPlace(found.purchasedFrom ?? "");
        setBoughtAt(found.purchasedAt ?? null);
        setTotal(found.quantityTotal != null ? String(found.quantityTotal) : "");
        setUnit(asUnit(found.quantityUnit));
        setLeft(found.quantityLeft ?? null);
        setOpenedAt(found.openedAt ?? null);
        setExpiresAt(found.expiresAt ?? null);
        setFinished(found.isFinished);
      })
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={theme.primary} />
      </View>
    );
  }

  if (!item) {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background, alignItems: "center", justifyContent: "center", padding: 24 }}>
        <Text style={{ color: theme.muted }}>We couldn&apos;t find this product on your shelf.</Text>
        <Pressable onPress={() => router.back()} accessibilityRole="button" className="mt-3">
          <Text style={{ color: theme.primary, fontWeight: "700" }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const name = item.product?.name || item.customName || "Product";
  const brand = item.product?.brand || item.customBrand || "";
  const priceNum = price ? Number(price) : null;
  const totalNum = total ? Number(total) : null;
  const pct = percentLeft(totalNum, left);
  const cost = costPerUnitText(priceNum, totalNum, unit, currency);

  const save = async () => {
    setSaving(true);
    try {
      await updateMyProduct(item.id, {
        purchasePrice: priceNum,
        purchaseCurrency: priceNum != null ? currency : null,
        purchasedAt: boughtAt,
        purchasedFrom: place.trim() || null,
        quantityTotal: totalNum,
        quantityUnit: totalNum != null ? unit : null,
        quantityLeft: totalNum != null ? left : null,
        openedAt,
        expiresAt,
        isFinished: finished,
      });
      Toast.show({ type: "success", text1: "Saved" });
      router.back();
    } catch (err: any) {
      Toast.show({ type: "error", text1: err.message || "Could not save" });
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    try {
      await removeMyProduct(item.id);
      Toast.show({ type: "success", text1: "Removed from your shelf" });
      router.back();
    } catch {
      Toast.show({ type: "error", text1: "Could not remove" });
      setConfirmRemove(false);
    }
  };

  const summary = [
    priceNum != null ? `Paid ${formatMoney(priceNum, currency)}${cost ? ` (${cost})` : ""}` : null,
    boughtAt || place.trim() ? `Bought${boughtAt ? ` ${formatDate(boughtAt)}` : ""}${place.trim() ? ` from ${place.trim()}` : ""}` : null,
    totalNum != null ? `${formatSize(totalNum, unit)}${pct != null ? ` · ${pct}% left` : ""}` : null,
  ].filter(Boolean) as string[];

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 24 }}
      >
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Back"
          className="items-center justify-center rounded-full mb-4"
          style={{ width: 42, height: 42, backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }}
        >
          <ChevronLeft size={22} color={theme.foreground} />
        </Pressable>

        <Card className="p-4 mb-4" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
          <View className="flex-row items-center">
            <ProductTile category={item.product?.category} name={name} imageUrl={item.product?.imageUrl ?? null} size={64} />
            <View className="flex-1 ml-3">
              {brand ? (
                <Text numberOfLines={1} style={{ color: theme.muted, fontSize: 12, fontWeight: "700", textTransform: "uppercase" }}>
                  {brand}
                </Text>
              ) : null}
              <Text numberOfLines={2} style={{ color: theme.foreground, fontSize: 17, fontWeight: "800" }}>
                {name}
              </Text>
            </View>
          </View>
          {summary.length > 0 ? (
            <View className="mt-3">
              {summary.map((line) => (
                <Text key={line} style={{ color: theme.muted, fontSize: 13, lineHeight: 20 }}>
                  {line}
                </Text>
              ))}
            </View>
          ) : (
            <Text style={{ color: theme.muted, fontSize: 13, marginTop: 10 }}>Add what you paid, where you bought it and its size below.</Text>
          )}
        </Card>

        <PurchaseFields
          theme={theme}
          price={price}
          currency={currency}
          place={place}
          boughtAt={boughtAt}
          onPrice={setPrice}
          onCurrency={setCurrency}
          onPlace={setPlace}
          onBoughtAt={setBoughtAt}
        />

        <SizeFields
          theme={theme}
          total={total}
          unit={unit}
          onTotal={(v) => {
            setTotal(v);
            // A new size on a pack with nothing recorded starts it full.
            if (left == null && v) setLeft(Number(v));
          }}
          onUnit={setUnit}
        />

        {totalNum != null && totalNum > 0 ? (
          <Card className="p-4 mb-4" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
            <View className="flex-row items-center justify-between mb-2">
              <Text style={{ color: theme.foreground, fontSize: 14, fontWeight: "700" }}>How much is left?</Text>
              <Text style={{ color: theme.muted, fontSize: 13 }}>
                {pct != null ? `${pct}% · ${left} of ${totalNum} ${unit}` : "Not set"}
              </Text>
            </View>
            <View className="rounded-full overflow-hidden mb-3" style={{ height: 8, backgroundColor: `${theme.primary}22` }}>
              <View style={{ width: `${pct ?? 0}%`, height: 8, backgroundColor: pct != null && pct <= 20 ? "#EF4444" : theme.primary }} />
            </View>
            <View className="flex-row flex-wrap gap-2">
              {LEFT_CHOICES.map((c) => {
                const active = pct === c.percent;
                return (
                  <Pressable
                    key={c.label}
                    onPress={() => setLeft(amountForPercent(totalNum, c.percent))}
                    accessibilityRole="button"
                    className="rounded-full px-3.5"
                    style={{
                      height: 36,
                      justifyContent: "center",
                      backgroundColor: active ? theme.primary : theme.background,
                      borderWidth: 1,
                      borderColor: active ? theme.primary : theme.border,
                    }}
                  >
                    <Text style={{ color: active ? "#fff" : theme.foreground, fontSize: 13, fontWeight: "700" }}>{c.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Card>
        ) : null}

        <Card className="p-4 mb-4" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
          <DateField theme={theme} label="Opened on" value={openedAt} presets={pastDatePresets()} onChange={setOpenedAt} />
          <View style={{ height: 16 }} />
          <DateField theme={theme} label="Expires on" value={expiresAt} presets={futureDatePresets()} onChange={setExpiresAt} />
        </Card>

        <Pressable
          onPress={() => setFinished((f) => !f)}
          accessibilityRole="button"
          accessibilityState={{ selected: finished }}
          className="flex-row items-center justify-center gap-2 rounded-full mb-3"
          style={{
            height: 48,
            backgroundColor: finished ? theme.primary : theme.card,
            borderWidth: 1,
            borderColor: finished ? theme.primary : theme.border,
          }}
        >
          <PackageCheck size={17} color={finished ? "#fff" : theme.foreground} />
          <Text style={{ color: finished ? "#fff" : theme.foreground, fontWeight: "800", fontSize: 14 }}>
            {finished ? "Marked as finished" : "Mark as finished"}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setConfirmRemove(true)}
          accessibilityRole="button"
          className="flex-row items-center justify-center gap-2 py-3"
        >
          <Trash2 size={15} color="#DC2626" />
          <Text style={{ color: "#DC2626", fontWeight: "700", fontSize: 13.5 }}>Remove from my shelf</Text>
        </Pressable>
      </ScrollView>

      <View style={{ backgroundColor: theme.card, borderTopWidth: 1, borderTopColor: theme.border, padding: 16, paddingBottom: insets.bottom + 16 }}>
        <Pressable
          onPress={save}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel="Save"
          className="flex-row items-center justify-center gap-2 rounded-full"
          style={{ height: 54, backgroundColor: saving ? theme.primaryLight : theme.primary }}
        >
          {saving ? <ActivityIndicator size="small" color={theme.primary} /> : null}
          <Text style={{ color: saving ? theme.primary : "#fff", fontWeight: "800", fontSize: 15.5 }}>{saving ? "Saving..." : "Save"}</Text>
        </Pressable>
      </View>

      <ConfirmDialog
        theme={theme}
        visible={confirmRemove}
        title="Remove this product?"
        message={`"${name}" will be removed from your shelf. Routines that use it keep it.`}
        confirmLabel="Remove"
        danger
        onConfirm={remove}
        onCancel={() => setConfirmRemove(false)}
      />
    </View>
  );
}
