import { useFocusEffect, useRouter } from "expo-router";
import { Moon, Plus, Sun } from "lucide-react-native";
import React, { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { Text } from "../../../components/ui/Text";
import { ConfirmDialog } from "../../../components/ConfirmDialog";
import { RoutineCard, type ShelfEntry } from "../../../components/routine/RoutineCard";
import { ExpirySheet } from "../../../components/routine/ExpirySheet";
import { ProgressRing } from "../../../components/routine/ProgressRing";
import { QuotaBadge } from "../../../components/routine/QuotaBadge";
import { LimitCard } from "../../../components/routine/LimitCard";
import { RoutineArt } from "../../../components/home/art/RoutineArt";
import {
  getMyRoutines,
  getRoutineLimits,
  logRoutineStep,
  deleteRoutine,
  Routine,
  RoutineLimits,
} from "../../../src/api/routines";
import { getMyProducts, updateMyProduct } from "../../../src/api/userProducts";
import { loadDismissedExpiryPrompts, saveDismissedExpiryPrompts } from "../../../src/lib/expiryPromptStore";
import { expiryAfterMonths } from "../../../src/lib/shelfNudge";
import { useTheme } from "../../../src/theme/ThemeContext";
import { iconColors } from "../../../src/theme/iconColors";
import { preferredTimeOfDay, routineProgress } from "../../../src/lib/homeCopy";
import { quotaMessage, routineQuota } from "../../../src/lib/premium";

type Period = "morning" | "evening";

export default function RoutineScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [limits, setLimits] = useState<RoutineLimits | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [period, setPeriod] = useState<Period>(preferredTimeOfDay());
  const [toDelete, setToDelete] = useState<Routine | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [shelf, setShelf] = useState<Record<string, ShelfEntry>>({});
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [expiryTarget, setExpiryTarget] = useState<{ entry: ShelfEntry; name: string } | null>(null);
  const [savingExpiry, setSavingExpiry] = useState(false);

  const quota = routineQuota(limits);

  const load = useCallback(async () => {
    try {
      const [data, lim, mine, gone] = await Promise.all([
        getMyRoutines(),
        getRoutineLimits().catch(() => null),
        // The shelf only powers nudges, so a failure here just means none are shown.
        getMyProducts().catch(() => []),
        loadDismissedExpiryPrompts(),
      ]);
      setRoutines(data);
      setLimits(lim);
      setDismissed(gone);
      // One entry per product; if it is on the shelf twice, the one still in use wins.
      const byProduct: Record<string, ShelfEntry> = {};
      for (const up of mine) {
        if (!up.product) continue;
        const existing = byProduct[up.product.id];
        if (existing && !existing.isFinished) continue;
        byProduct[up.product.id] = {
          id: up.id,
          expiresAt: up.expiresAt,
          quantityTotal: up.quantityTotal,
          quantityLeft: up.quantityLeft,
          isFinished: up.isFinished,
        };
      }
      setShelf(byProduct);
    } catch {
      setRoutines([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  // Free accounts at their limit go to the Premium screen instead of the builder.
  // (The server enforces the limit too, so this is only a shortcut.)
  const addRoutine = (time?: Period) => {
    if (quota.atLimit) {
      router.push("/(main)/premium");
      return;
    }
    router.push({ pathname: "/(main)/routine-builder", params: time ? { time } : {} });
  };

  const handleToggle = async (routineId: string, stepId: string, currentlyCompleted: boolean) => {
    setRoutines((prev) =>
      prev.map((r) =>
        r.id === routineId
          ? { ...r, steps: r.steps.map((s) => (s.id === stepId ? { ...s, completed: !currentlyCompleted } : s)) }
          : r,
      ),
    );
    try {
      await logRoutineStep(stepId, !currentlyCompleted);
    } catch {
      Toast.show({ type: "error", text1: "Could not save — try again" });
      load();
    }
  };

  const saveExpiry = async (months: number) => {
    if (!expiryTarget) return;
    setSavingExpiry(true);
    try {
      const expiresAt = expiryAfterMonths(months);
      await updateMyProduct(expiryTarget.entry.id, { expiresAt });
      setShelf((prev) =>
        Object.fromEntries(
          Object.entries(prev).map(([pid, e]) => [pid, e.id === expiryTarget.entry.id ? { ...e, expiresAt } : e]),
        ),
      );
      setExpiryTarget(null);
    } catch {
      Toast.show({ type: "error", text1: "Could not save the date — try again" });
    } finally {
      setSavingExpiry(false);
    }
  };

  const dismissExpiryPrompt = () => {
    if (!expiryTarget) return;
    const next = [...dismissed, expiryTarget.entry.id];
    setDismissed(next);
    saveDismissedExpiryPrompts(next);
    setExpiryTarget(null);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await deleteRoutine(toDelete.id);
      setRoutines((prev) => prev.filter((r) => r.id !== toDelete.id));
      setLimits((l) => (l ? { ...l, count: Math.max(0, l.count - 1) } : l));
      Toast.show({ type: "success", text1: "Routine deleted" });
      setToDelete(null);
    } catch {
      Toast.show({ type: "error", text1: "Could not delete routine" });
    } finally {
      setDeleting(false);
    }
  };

  const today = routines.reduce(
    (sum, r) => {
      const p = routineProgress(r);
      return { done: sum.done + p.done, total: sum.total + p.total };
    },
    { done: 0, total: 0 },
  );
  const inPeriod = routines.filter((r) => r.timeOfDay === period);
  const countFor = (t: Period) => routines.filter((r) => r.timeOfDay === t).length;
  const periodColor = period === "morning" ? iconColors.morning : iconColors.evening;
  const dateText = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <LinearGradient
        colors={[theme.primaryLight, theme.background]}
        start={{ x: 0.2, y: 0 }}
        end={{ x: 0.8, y: 1 }}
        pointerEvents="none"
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 300 }}
      />
      <ScrollView
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingHorizontal: 16, paddingBottom: 40, gap: 16 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={theme.primary} colors={[theme.primary]} />}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between">
          <View>
            <Text accessibilityRole="header" style={{ color: theme.foreground, fontSize: 28, fontWeight: "800" }}>
              My Routine
            </Text>
            <Text style={{ color: theme.muted, fontSize: 13.5, marginTop: 2 }}>{dateText}</Text>
          </View>
          <Pressable
            onPress={() => addRoutine()}
            accessibilityRole="button"
            accessibilityLabel={quota.atLimit ? "Add routine (limit reached, open Premium)" : "Add routine"}
            className="items-center justify-center rounded-full"
            style={{
              width: 48,
              height: 48,
              backgroundColor: theme.primary,
              shadowColor: theme.primary,
              shadowOpacity: 0.35,
              shadowRadius: 10,
              shadowOffset: { width: 0, height: 5 },
              elevation: 5,
            }}
          >
            <Plus size={24} color="#fff" strokeWidth={2.5} />
          </Pressable>
        </View>

        {quota.badge ? (
          <View className="flex-row items-center gap-3 -mt-2">
            <QuotaBadge quota={quota} onPress={() => router.push("/(main)/premium")} />
            <Text style={{ color: theme.muted, fontSize: 12.5, flex: 1 }}>{quotaMessage(quota)}</Text>
          </View>
        ) : null}

        {loading ? (
          <View className="items-center py-16">
            <ActivityIndicator color={theme.primary} />
          </View>
        ) : routines.length === 0 ? (
          <View
            className="items-center"
            style={{ backgroundColor: theme.card, borderRadius: 28, borderWidth: 1, borderColor: theme.border, padding: 24 }}
          >
            <RoutineArt green={iconColors.green} />
            <Text style={{ color: theme.foreground, fontSize: 20, fontWeight: "800", marginTop: 12, textAlign: "center" }}>
              Build your first routine
            </Text>
            <Text style={{ color: theme.muted, fontSize: 13.5, lineHeight: 20, textAlign: "center", marginTop: 6 }}>
              Pick the products you use, in the order you apply them, and tick them off each day.
            </Text>
            <View className="flex-row gap-3 mt-5">
              <Pressable
                onPress={() => addRoutine("morning")}
                accessibilityRole="button"
                className="flex-row items-center gap-2 rounded-full px-5"
                style={{ height: 46, backgroundColor: iconColors.morning }}
              >
                <Sun size={17} color="#fff" />
                <Text style={{ color: "#fff", fontWeight: "800", fontSize: 14 }}>Morning</Text>
              </Pressable>
              <Pressable
                onPress={() => addRoutine("evening")}
                accessibilityRole="button"
                className="flex-row items-center gap-2 rounded-full px-5"
                style={{ height: 46, backgroundColor: iconColors.evening }}
              >
                <Moon size={17} color="#fff" />
                <Text style={{ color: "#fff", fontWeight: "800", fontSize: 14 }}>Evening</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <>
            {/* Today's progress */}
            <LinearGradient
              colors={[`${theme.primary}26`, theme.card]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{ borderRadius: 28, padding: 18, borderWidth: 1, borderColor: theme.border, flexDirection: "row", alignItems: "center" }}
            >
              <ProgressRing done={today.done} total={today.total} color={theme.primary} track={`${theme.primary}22`} textColor={theme.foreground} />
              <View className="flex-1 ml-4">
                <Text style={{ color: theme.foreground, fontSize: 17, fontWeight: "800" }}>
                  {today.total > 0 && today.done === today.total ? "Skin day complete!" : "Today's progress"}
                </Text>
                <Text style={{ color: theme.muted, fontSize: 13, lineHeight: 18, marginTop: 3 }}>
                  {today.total > 0 && today.done === today.total
                    ? "Every step is done. See you tomorrow."
                    : `${today.total - today.done} step${today.total - today.done === 1 ? "" : "s"} to go across ${routines.length} routine${routines.length === 1 ? "" : "s"}.`}
                </Text>
              </View>
            </LinearGradient>

            {/* Morning / Evening switch */}
            <View
              className="flex-row rounded-full p-1"
              style={{ backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }}
              accessibilityRole="tablist"
            >
              {(["morning", "evening"] as Period[]).map((p) => {
                const active = period === p;
                const color = p === "morning" ? iconColors.morning : iconColors.evening;
                const Icon = p === "morning" ? Sun : Moon;
                return (
                  <Pressable
                    key={p}
                    onPress={() => setPeriod(p)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                    accessibilityLabel={`${p === "morning" ? "Morning" : "Evening"} routines`}
                    className="flex-1 flex-row items-center justify-center gap-2 rounded-full"
                    style={{ height: 42, backgroundColor: active ? color : "transparent" }}
                  >
                    <Icon size={16} color={active ? "#fff" : theme.muted} />
                    <Text style={{ color: active ? "#fff" : theme.muted, fontWeight: "800", fontSize: 13.5 }}>
                      {p === "morning" ? "Morning" : "Evening"}
                    </Text>
                    <View
                      className="items-center justify-center rounded-full px-1.5"
                      style={{ minWidth: 20, height: 20, backgroundColor: active ? "rgba(255,255,255,0.3)" : `${color}22` }}
                    >
                      <Text style={{ color: active ? "#fff" : color, fontSize: 11, fontWeight: "800" }}>{countFor(p)}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            {inPeriod.length === 0 ? (
              <Pressable
                onPress={() => addRoutine(period)}
                accessibilityRole="button"
                className="items-center rounded-3xl py-8"
                style={{ borderWidth: 1.5, borderStyle: "dashed", borderColor: `${periodColor}77`, backgroundColor: `${periodColor}0D` }}
              >
                <Plus size={26} color={periodColor} />
                <Text style={{ color: theme.foreground, fontWeight: "800", fontSize: 15, marginTop: 6 }}>
                  Add a {period} routine
                </Text>
                <Text style={{ color: theme.muted, fontSize: 12.5, marginTop: 2 }}>
                  {quota.atLimit ? "Premium needed for more routines" : "Takes a minute"}
                </Text>
              </Pressable>
            ) : (
              inPeriod.map((routine) => (
                <RoutineCard
                  shelf={shelf}
                  dismissedPrompts={dismissed}
                  onAddExpiry={(entry, name) => setExpiryTarget({ entry, name })}
                  key={routine.id}
                  theme={theme}
                  routine={routine}
                  onToggle={(stepId, done) => handleToggle(routine.id, stepId, done)}
                  onDelete={() => setToDelete(routine)}
                />
              ))
            )}

            {quota.atLimit && quota.limit !== null ? (
              <LimitCard theme={theme} limit={quota.limit} onUpgrade={() => router.push("/(main)/premium")} />
            ) : inPeriod.length > 0 ? (
              <Pressable
                onPress={() => addRoutine(period)}
                accessibilityRole="button"
                className="flex-row items-center justify-center gap-2 rounded-full"
                style={{ height: 50, borderWidth: 1.5, borderStyle: "dashed", borderColor: theme.primary }}
              >
                <Plus size={18} color={theme.primary} />
                <Text style={{ color: theme.primary, fontWeight: "800", fontSize: 14 }}>Add another routine</Text>
              </Pressable>
            ) : null}
          </>
        )}
      </ScrollView>

      <ConfirmDialog
        theme={theme}
        visible={toDelete !== null}
        title="Delete routine?"
        message={toDelete ? `"${toDelete.name}" and its steps will be removed. This can't be undone.` : ""}
        confirmLabel="Delete"
        danger
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setToDelete(null)}
      />

      <ExpirySheet
        theme={theme}
        productName={expiryTarget?.name ?? null}
        busy={savingExpiry}
        onPick={saveExpiry}
        onDismissForever={dismissExpiryPrompt}
        onClose={() => !savingExpiry && setExpiryTarget(null)}
      />
    </View>
  );
}
