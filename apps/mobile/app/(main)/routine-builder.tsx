import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Moon,
  PenLine,
  Pencil,
  Pill,
  Plus,
  Scissors,
  Sparkles,
  Sun,
  X,
} from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Toast from "react-native-toast-message";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Text } from "../../components/ui/Text";
import { AuthField } from "../../components/auth/AuthField";
import { ProductTile } from "../../components/routine/ProductTile";
import { ProductPickerSheet } from "../../components/routine/ProductPickerSheet";
import { LimitCard } from "../../components/routine/LimitCard";
import { RoutineArt } from "../../components/home/art/RoutineArt";
import { getProduct, Product } from "../../src/api/products";
import { ensureOnShelf } from "../../src/api/userProducts";
import { createRoutine, getRoutineLimits, isRoutineLimitError } from "../../src/api/routines";
import { useTheme } from "../../src/theme/ThemeContext";
import { iconColors } from "../../src/theme/iconColors";
import { routineQuota, type RoutineQuota } from "../../src/lib/premium";
import {
  KINDS,
  kindLabel,
  slotByKey,
  slotsFor,
  sortSlotKeys,
  templatesFor,
  type Period,
  type RoutineKind,
  type Template,
} from "../../src/lib/routineTemplates";

type Stage = "kind" | "mode" | "steps" | "form";

/** One step of the routine being built: the kind of product it is for (if any) and the chosen product. */
interface Row {
  id: string;
  slotKey: string | null;
  product: Product | null;
}

const MAX_STEPS = 15;
const KIND_ICON = { skincare: Droplets, haircare: Scissors, supplements: Pill, other: Sparkles } as const;

export default function RoutineBuilderScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const params = useLocalSearchParams<{ time?: string; productId?: string }>();

  // Opened from a product page: go straight to the form with that product already in it.
  const [stage, setStage] = useState<Stage>(params.productId ? "form" : "kind");
  const [kind, setKind] = useState<RoutineKind>("skincare");
  const [name, setName] = useState("");
  const [timeOfDay, setTimeOfDay] = useState<Period>(params.time === "evening" ? "evening" : "morning");
  const [rows, setRows] = useState<Row[]>([]);
  // The kinds of step chosen on the "Choose your steps" screen (cleanser, serum, ...).
  const [selected, setSelected] = useState<string[]>([]);
  const [pickingId, setPickingId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [quota, setQuota] = useState<RoutineQuota | null>(null);
  const seq = useRef(0);
  const newId = () => `row-${++seq.current}`;

  useEffect(() => {
    if (!params.productId) return;
    getProduct(params.productId)
      .then((p) =>
        setRows((prev) =>
          prev.some((r) => r.product?.id === p.id) ? prev : [{ id: `row-product-${p.id}`, slotKey: null, product: p }, ...prev],
        ),
      )
      .catch(() => {});
  }, [params.productId]);

  // Free accounts that already have all their routines see the limit screen instead of the form.
  // If the check fails the form still opens, because the server enforces the limit anyway.
  useEffect(() => {
    getRoutineLimits()
      .then((l) => setQuota(routineQuota(l)))
      .catch(() => setQuota(routineQuota(null)));
  }, []);

  const picking = rows.find((r) => r.id === pickingId) ?? null;
  const filled = rows.filter((r) => r.product);
  const empty = rows.length - filled.length;

  const startScratch = (k: RoutineKind) => {
    setKind(k);
    setRows([]);
    setSelected([]);
    setName("");
    // "Others" has no kinds of step to choose from, so it goes straight to a blank routine.
    setStage(k === "other" ? "form" : "steps");
  };

  const chooseKind = (k: RoutineKind) => {
    setKind(k);
    if (k === "other") startScratch(k);
    else setStage("mode");
  };

  // A starter routine only picks which kinds of step to begin with; products are chosen next.
  const startFromTemplate = (t: Template) => {
    setName(t.name);
    setTimeOfDay(t.timeOfDay);
    setSelected(t.slotKeys);
    setStage("steps");
  };

  const toggleStep = (key: string) => {
    setSelected((prev) => sortSlotKeys(kind, prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
  };

  // Keeps the products already chosen for steps that stay, and adds an empty step for each new one.
  const continueFromSteps = () => {
    if (selected.length === 0) {
      Toast.show({ type: "error", text1: "Pick at least one step" });
      return;
    }
    setRows((prev) => [
      ...selected.map((key) => prev.find((r) => r.slotKey === key) ?? { id: newId(), slotKey: key, product: null }),
      ...prev.filter((r) => r.slotKey === null),
    ]);
    setStage("form");
  };

  const addRow = (slotKey: string | null) => {
    if (rows.length >= MAX_STEPS) {
      Toast.show({ type: "error", text1: `A routine can have at most ${MAX_STEPS} steps` });
      return;
    }
    const id = newId();
    setRows((prev) => [...prev, { id, slotKey, product: null }]);
    setPickingId(id);
  };

  const pickProduct = (product: Product) => {
    setRows((prev) => prev.map((r) => (r.id === pickingId ? { ...r, product } : r)));
    setPickingId(null);
  };

  const removeRow = (id: string) => {
    const row = rows.find((r) => r.id === id);
    if (row?.slotKey) setSelected((prev) => prev.filter((k) => k !== row.slotKey));
    setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const back = () => {
    if (stage === "mode") setStage("kind");
    else if (stage === "steps") setStage("mode");
    else if (stage === "form" && kind !== "other" && !params.productId) setStage("steps");
    else router.back();
  };

  const handleSubmit = async () => {
    if (filled.length === 0) {
      Toast.show({ type: "error", text1: "Choose at least one product" });
      return;
    }
    const finalName = name.trim() || `${kindLabel(kind)} ${timeOfDay}`;
    const ids = filled.map((r) => r.product!.id);
    setSubmitting(true);
    try {
      await createRoutine({ name: finalName, timeOfDay, kind, productIds: ids });
      // A routine only holds products you use, so they go on your shelf too (skipping ones already there).
      await ensureOnShelf(ids);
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

  const canSave = filled.length > 0 && !submitting;

  const title =
    stage === "kind"
      ? "New routine"
      : stage === "mode"
        ? `${kindLabel(kind)} routine`
        : stage === "steps"
          ? "Choose your steps"
          : name.trim() || `${kindLabel(kind)} routine`;

  const Header = (
    <View className="flex-row items-center mb-5">
      <Pressable
        onPress={back}
        accessibilityRole="button"
        accessibilityLabel="Back"
        className="items-center justify-center rounded-full"
        style={{ width: 42, height: 42, backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }}
      >
        <ChevronLeft size={22} color={theme.foreground} />
      </Pressable>
      <Text
        numberOfLines={1}
        accessibilityRole="header"
        style={{ color: theme.foreground, fontSize: 24, fontWeight: "800", marginLeft: 14, flex: 1 }}
      >
        {title}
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

  const background = (
    <LinearGradient
      colors={[theme.primaryLight, theme.background]}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 1 }}
      pointerEvents="none"
      style={{ position: "absolute", top: 0, left: 0, right: 0, height: 240 }}
    />
  );

  // Step 1: what the routine is for.
  if (stage === "kind") {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background }}>
        {background}
        <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: insets.bottom + 24 }}>
          {Header}
          <Text style={{ color: theme.muted, fontSize: 14, marginBottom: 14 }}>What is this routine for?</Text>
          {KINDS.map((k) => {
            const Icon = KIND_ICON[k.key];
            return (
              <Pressable
                key={k.key}
                onPress={() => chooseKind(k.key)}
                accessibilityRole="button"
                accessibilityLabel={k.label}
                className="flex-row items-center mb-3"
                style={{ backgroundColor: theme.card, borderRadius: 24, borderWidth: 1, borderColor: theme.border, padding: 16 }}
              >
                <View className="items-center justify-center rounded-2xl" style={{ width: 52, height: 52, backgroundColor: `${theme.primary}1A` }}>
                  <Icon size={26} color={theme.primary} />
                </View>
                <View className="flex-1 mx-3">
                  <Text style={{ color: theme.foreground, fontSize: 16, fontWeight: "800" }}>{k.label}</Text>
                  <Text style={{ color: theme.muted, fontSize: 12.5, marginTop: 2 }}>{k.blurb}</Text>
                </View>
                <ChevronRight size={20} color={theme.muted} />
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    );
  }

  // Step 2: build from scratch (first, so it is easy to find) or start from one of ours.
  if (stage === "mode") {
    const templates = templatesFor(kind);
    return (
      <View style={{ flex: 1, backgroundColor: theme.background }}>
        {background}
        <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: insets.bottom + 24 }}>
          {Header}

          <Pressable
            onPress={() => startScratch(kind)}
            accessibilityRole="button"
            accessibilityLabel="Build from scratch"
            className="flex-row items-center"
            style={{ borderRadius: 24, borderWidth: 1.5, borderStyle: "dashed", borderColor: theme.primary, backgroundColor: `${theme.primary}0D`, padding: 16 }}
          >
            <View className="items-center justify-center rounded-2xl" style={{ width: 48, height: 48, backgroundColor: `${theme.primary}1A` }}>
              <PenLine size={24} color={theme.primary} />
            </View>
            <View className="flex-1 mx-3">
              <Text style={{ color: theme.primary, fontSize: 16, fontWeight: "800" }}>Build from scratch</Text>
              <Text style={{ color: theme.muted, fontSize: 12.5, marginTop: 1 }}>Choose the steps you want, then a product for each</Text>
            </View>
            <ChevronRight size={20} color={theme.primary} />
          </Pressable>

          <Text style={{ color: theme.foreground, fontSize: 13.5, fontWeight: "700", marginTop: 22, marginBottom: 8 }}>Or start from one of ours</Text>
          {templates.map((t) => {
            const color = t.timeOfDay === "morning" ? iconColors.morning : iconColors.evening;
            const Icon = t.timeOfDay === "morning" ? Sun : Moon;
            return (
              <Pressable
                key={t.id}
                onPress={() => startFromTemplate(t)}
                accessibilityRole="button"
                accessibilityLabel={`Use ${t.name}`}
                className="mb-3"
                style={{ backgroundColor: theme.card, borderRadius: 24, borderWidth: 1, borderColor: theme.border, padding: 16 }}
              >
                <View className="flex-row items-center">
                  <View className="items-center justify-center rounded-2xl" style={{ width: 44, height: 44, backgroundColor: `${color}22` }}>
                    <Icon size={22} color={color} />
                  </View>
                  <View className="flex-1 mx-3">
                    <Text style={{ color: theme.foreground, fontSize: 16, fontWeight: "800" }}>{t.name}</Text>
                    <Text style={{ color: theme.muted, fontSize: 12.5, marginTop: 1 }}>{t.blurb}</Text>
                  </View>
                  <ChevronRight size={20} color={theme.muted} />
                </View>
                <Text style={{ color: theme.foreground, fontSize: 12.5, fontWeight: "700", marginTop: 10 }}>
                  {t.slotKeys.map((key) => slotByKey(kind, key)?.label ?? key).join("  →  ")}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>
    );
  }

  // Step 3: tick the kinds of step you want. No products yet. A starter routine arrives with its steps ticked.
  if (stage === "steps") {
    return (
      <View style={{ flex: 1, backgroundColor: theme.background }}>
        {background}
        <ScrollView contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 24 }}>
          {Header}
          <Text style={{ color: theme.muted, fontSize: 14, marginBottom: 14 }}>
            Tap the steps you want in your routine. You will choose a product for each one next.
          </Text>
          {slotsFor(kind).map((slot) => {
            const on = selected.includes(slot.key);
            return (
              <Pressable
                key={slot.key}
                onPress={() => toggleStep(slot.key)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: on }}
                accessibilityLabel={slot.label}
                className="flex-row items-center mb-2.5"
                style={{
                  backgroundColor: on ? `${theme.primary}12` : theme.card,
                  borderRadius: 20,
                  borderWidth: on ? 1.5 : 1,
                  borderColor: on ? theme.primary : theme.border,
                  padding: 14,
                }}
              >
                <ProductTile name={slot.label} size={44} />
                <View className="flex-1 mx-3">
                  <Text style={{ color: theme.foreground, fontSize: 15, fontWeight: "800" }}>{slot.label}</Text>
                  <Text style={{ color: theme.muted, fontSize: 12.5, marginTop: 1 }}>{slot.tip}</Text>
                </View>
                <View
                  className="items-center justify-center rounded-full"
                  style={{
                    width: 28,
                    height: 28,
                    backgroundColor: on ? theme.primary : "transparent",
                    borderWidth: on ? 0 : 1.5,
                    borderColor: theme.border,
                  }}
                >
                  {on ? <Check size={16} color="#fff" strokeWidth={3} /> : null}
                </View>
              </Pressable>
            );
          })}
        </ScrollView>
        <View style={{ backgroundColor: theme.card, borderTopWidth: 1, borderTopColor: theme.border, padding: 16, paddingBottom: insets.bottom + 16 }}>
          <Pressable
            onPress={continueFromSteps}
            disabled={selected.length === 0}
            accessibilityRole="button"
            accessibilityLabel="Continue"
            className="items-center justify-center rounded-full"
            style={{ height: 54, backgroundColor: selected.length > 0 ? theme.primary : theme.primaryLight }}
          >
            <Text style={{ color: selected.length > 0 ? "#fff" : theme.primary, fontWeight: "800", fontSize: 15.5 }}>
              {selected.length > 0 ? `Continue with ${selected.length} ${selected.length === 1 ? "step" : "steps"}` : "Pick at least one step"}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  const examples: Record<RoutineKind, string> = {
    skincare: "Glow morning routine",
    haircare: "Wash day",
    supplements: "Daily vitamins",
    other: "My routine",
  };

  // Step 3: the routine itself.
  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      {background}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 24 }}
      >
        {Header}

        <AuthField
          label="Routine name"
          icon={PenLine}
          placeholder={`e.g. ${examples[kind]}`}
          value={name}
          onChangeText={setName}
          maxLength={60}
          returnKeyType="done"
        />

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
                style={{ backgroundColor: active ? color : theme.card, borderWidth: 1.5, borderColor: active ? color : theme.border }}
              >
                <Icon size={26} color={active ? "#fff" : color} />
                <Text style={{ color: active ? "#fff" : theme.foreground, fontWeight: "800", fontSize: 14, marginTop: 6 }}>
                  {p === "morning" ? "Morning" : "Evening"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View className="flex-row items-center justify-between mt-6 mb-2">
          <Text style={{ color: theme.foreground, fontSize: 13.5, fontWeight: "700" }}>Steps</Text>
          {rows.length > 0 ? (
            <Text style={{ color: theme.muted, fontSize: 12.5 }}>
              {filled.length} of {rows.length} chosen
            </Text>
          ) : null}
        </View>

        {rows.map((row, index) => {
          const slot = row.slotKey ? slotByKey(kind, row.slotKey) : null;
          return (
            <View key={row.id} className="mb-2.5">
              <Pressable
                onPress={() => setPickingId(row.id)}
                accessibilityRole="button"
                accessibilityLabel={row.product ? `Change ${row.product.name}` : `Choose ${slot?.label ?? "a product"}`}
                className="flex-row items-center"
                style={
                  row.product
                    ? { backgroundColor: theme.card, borderRadius: 20, borderWidth: 1, borderColor: theme.border, padding: 12 }
                    : {
                        borderRadius: 20,
                        borderWidth: 1.5,
                        borderStyle: "dashed",
                        borderColor: theme.primary,
                        backgroundColor: `${theme.primary}0D`,
                        padding: 12,
                      }
                }
              >
                {row.product ? (
                  <ProductTile category={row.product.category} name={row.product.name} imageUrl={row.product.imageUrl} size={42} />
                ) : (
                  <View className="items-center justify-center rounded-2xl" style={{ width: 42, height: 42, backgroundColor: `${theme.primary}1A` }}>
                    <Plus size={20} color={theme.primary} />
                  </View>
                )}
                <View className="flex-1 mx-3">
                  {row.product ? (
                    <>
                      <Text numberOfLines={1} style={{ color: theme.muted, fontSize: 11, fontWeight: "700", textTransform: "uppercase" }}>
                        {index + 1}. {slot ? slot.label : row.product.brand}
                      </Text>
                      <Text numberOfLines={2} style={{ color: theme.foreground, fontSize: 14, fontWeight: "700" }}>
                        {row.product.name}
                      </Text>
                    </>
                  ) : (
                    <>
                      <Text style={{ color: theme.primary, fontSize: 14, fontWeight: "800" }}>
                        {index + 1}. {slot ? `Choose a ${slot.label.toLowerCase()}` : "Choose a product"}
                      </Text>
                      <Text style={{ color: theme.muted, fontSize: 12, marginTop: 1 }}>{slot ? slot.tip : "From your shelf or search"}</Text>
                    </>
                  )}
                </View>
                <Pressable
                  onPress={() => removeRow(row.id)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove step ${index + 1}`}
                  className="items-center justify-center rounded-full"
                  style={{ width: 34, height: 34, backgroundColor: theme.background }}
                >
                  <X size={16} color={theme.muted} />
                </Pressable>
              </Pressable>
            </View>
          );
        })}

        {kind === "other" ? (
          <Pressable
            onPress={() => addRow(null)}
            accessibilityRole="button"
            accessibilityLabel="Add a product"
            className="flex-row items-center justify-center gap-2 rounded-full"
            style={{ height: 50, borderWidth: 1.5, borderStyle: "dashed", borderColor: theme.primary, backgroundColor: `${theme.primary}0D` }}
          >
            <Plus size={18} color={theme.primary} />
            <Text style={{ color: theme.primary, fontWeight: "800", fontSize: 14 }}>
              {rows.length === 0 ? "Add your first product" : "Add a product"}
            </Text>
          </Pressable>
        ) : !params.productId ? (
          <Pressable
            onPress={() => setStage("steps")}
            accessibilityRole="button"
            accessibilityLabel="Change steps"
            className="flex-row items-center justify-center gap-2 rounded-full"
            style={{ height: 46, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.card }}
          >
            <Pencil size={15} color={theme.foreground} />
            <Text style={{ color: theme.foreground, fontWeight: "700", fontSize: 13.5 }}>Change steps</Text>
          </Pressable>
        ) : null}
      </ScrollView>

      <View style={{ backgroundColor: theme.card, borderTopWidth: 1, borderTopColor: theme.border, padding: 16, paddingBottom: insets.bottom + 16 }}>
        {empty > 0 && filled.length > 0 ? (
          <Text style={{ color: theme.muted, fontSize: 12.5, textAlign: "center", marginBottom: 8 }}>
            {empty} empty {empty === 1 ? "step" : "steps"} will be skipped
          </Text>
        ) : null}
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

      <ProductPickerSheet
        theme={theme}
        visible={pickingId !== null}
        slot={picking?.slotKey ? slotByKey(kind, picking.slotKey) : null}
        excludeIds={rows.flatMap((r) => (r.product ? [r.product.id] : []))}
        bottomInset={insets.bottom}
        onPick={pickProduct}
        onClose={() => setPickingId(null)}
      />
    </View>
  );
}
