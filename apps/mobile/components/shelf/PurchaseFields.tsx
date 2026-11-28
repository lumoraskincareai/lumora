import React from "react";
import { Pressable, ScrollView, View } from "react-native";
import { ShoppingBag } from "lucide-react-native";
import { Text, TextInput } from "../ui/Text";
import { Card } from "../ui/Card";
import { DateField } from "./DateField";
import { CURRENCIES, PLACE_SUGGESTIONS, currencySymbol, pastDatePresets } from "../../src/lib/shelfDetails";
import type { Palette } from "../../src/theme/palettes";

/** Price, currency, where it was bought and when. Controlled: the screen owns the values. */
export function PurchaseFields({
  theme,
  price,
  currency,
  place,
  boughtAt,
  onPrice,
  onCurrency,
  onPlace,
  onBoughtAt,
}: {
  theme: Palette;
  price: string;
  currency: string;
  place: string;
  boughtAt: string | null;
  onPrice: (v: string) => void;
  onCurrency: (v: string) => void;
  onPlace: (v: string) => void;
  onBoughtAt: (iso: string | null) => void;
}) {
  const input = { borderWidth: 1, borderColor: theme.border, backgroundColor: theme.background, color: theme.foreground } as const;

  return (
    <Card className="p-4 mb-4" style={{ backgroundColor: theme.card, borderColor: theme.border }}>
      <View className="flex-row items-center gap-2 mb-3">
        <ShoppingBag size={15} color={theme.primary} />
        <Text style={{ color: theme.foreground, fontSize: 14, fontWeight: "700" }}>Where you bought it</Text>
        <Text style={{ color: theme.muted, fontSize: 12 }}>(optional)</Text>
      </View>

      <Text style={{ color: theme.foreground, fontSize: 13.5, fontWeight: "700", marginBottom: 8 }}>Price paid</Text>
      <View className="flex-row items-center gap-2">
        <View className="rounded-xl px-3 items-center justify-center" style={{ height: 46, backgroundColor: theme.primaryLight }}>
          <Text style={{ color: theme.primary, fontWeight: "800", fontSize: 15 }}>{currencySymbol(currency).trim()}</Text>
        </View>
        <TextInput
          value={price}
          onChangeText={(t) => onPrice(t.replace(/[^0-9.]/g, ""))}
          placeholder="e.g. 499"
          placeholderTextColor={theme.muted}
          keyboardType="decimal-pad"
          className="flex-1 rounded-xl px-3.5 py-3 text-sm"
          style={input}
        />
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-2" keyboardShouldPersistTaps="handled">
        {CURRENCIES.map((c) => {
          const active = currency === c.code;
          return (
            <Pressable
              key={c.code}
              onPress={() => onCurrency(c.code)}
              accessibilityRole="button"
              accessibilityLabel={c.label}
              className="rounded-full px-3 mr-2"
              style={{
                height: 32,
                justifyContent: "center",
                backgroundColor: active ? theme.primaryLight : theme.background,
                borderWidth: 1,
                borderColor: active ? theme.primary : theme.border,
              }}
            >
              <Text style={{ color: active ? theme.primary : theme.muted, fontSize: 12, fontWeight: "700" }}>{c.code}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <Text style={{ color: theme.foreground, fontSize: 13.5, fontWeight: "700", marginTop: 16, marginBottom: 8 }}>Place</Text>
      <TextInput
        value={place}
        onChangeText={onPlace}
        placeholder="Store or website"
        placeholderTextColor={theme.muted}
        maxLength={80}
        className="rounded-xl px-3.5 py-3 text-sm"
        style={input}
      />
      <View className="flex-row flex-wrap gap-2 mt-2">
        {PLACE_SUGGESTIONS.map((p) => {
          const active = place.trim().toLowerCase() === p.toLowerCase();
          return (
            <Pressable
              key={p}
              onPress={() => onPlace(active ? "" : p)}
              accessibilityRole="button"
              className="rounded-full px-3"
              style={{
                height: 32,
                justifyContent: "center",
                backgroundColor: active ? theme.primaryLight : theme.background,
                borderWidth: 1,
                borderColor: active ? theme.primary : theme.border,
              }}
            >
              <Text style={{ color: active ? theme.primary : theme.muted, fontSize: 12, fontWeight: "700" }}>{p}</Text>
            </Pressable>
          );
        })}
      </View>

      <View className="mt-4">
        <DateField theme={theme} label="Bought on" value={boughtAt} presets={pastDatePresets()} onChange={onBoughtAt} />
      </View>
    </Card>
  );
}
