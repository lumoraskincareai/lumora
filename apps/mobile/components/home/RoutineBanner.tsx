import React from "react";
import { View, Pressable } from "react-native";
import { Text } from "../ui/Text";
import { LinearGradient } from "expo-linear-gradient";
import { ArrowRight, Lock, Moon, Plus, Sparkles, Sun } from "lucide-react-native";
import type { Palette } from "../../src/theme/palettes";
import type { Routine } from "../../src/api/routines";
import { iconColors } from "../../src/theme/iconColors";
import { nextStep, pickRoutine, routineProgress } from "../../src/lib/homeCopy";
import type { RoutineQuota } from "../../src/lib/premium";
import { QuotaBadge } from "../routine/QuotaBadge";
import { ProductTile } from "../routine/ProductTile";
import { RoutineArt } from "./art/RoutineArt";

/** Home card: the routine for this time of day, its progress, the next step, and a button to add another. */
export function RoutineBanner({
  theme,
  routines,
  quota,
  onOpen,
  onAdd,
  onPremium,
}: {
  theme: Palette;
  routines: Routine[];
  quota: RoutineQuota;
  onOpen: () => void;
  onAdd: (time?: "morning" | "evening") => void;
  onPremium: () => void;
}) {
  const green = iconColors.green;
  const routine = pickRoutine(routines);
  const progress = routine ? routineProgress(routine) : null;
  const allDone = progress ? progress.total > 0 && progress.done === progress.total : false;
  const next = routine ? nextStep(routine) : null;
  const color = routine?.timeOfDay === "evening" ? iconColors.evening : iconColors.morning;
  const PeriodIcon = routine?.timeOfDay === "evening" ? Moon : Sun;
  const pct = progress && progress.total > 0 ? (progress.done / progress.total) * 100 : 0;

  return (
    <LinearGradient
      colors={[`${green}38`, `${green}12`, theme.card]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ borderRadius: 28, padding: 18, borderWidth: 1, borderColor: `${green}40` }}
    >
      {/* Top row: label and the add button */}
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center gap-1">
          <Text style={{ color: theme.muted, fontSize: 11, fontWeight: "800", letterSpacing: 1.2 }}>TODAY&apos;S ROUTINE</Text>
          <Sparkles size={12} color={iconColors.amber} />
        </View>
        <Pressable
          onPress={() => onAdd()}
          accessibilityRole="button"
          accessibilityLabel={quota.atLimit ? "Add routine (limit reached, open Premium)" : "Add routine"}
          className="items-center justify-center rounded-full"
          style={{
            width: 38,
            height: 38,
            backgroundColor: quota.atLimit ? iconColors.amber : theme.primary,
            shadowColor: theme.primary,
            shadowOpacity: 0.28,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 4 },
            elevation: 4,
          }}
        >
          {quota.atLimit ? <Lock size={17} color="#fff" /> : <Plus size={21} color="#fff" strokeWidth={2.6} />}
        </Pressable>
      </View>

      <Pressable
        onPress={routine ? onOpen : () => onAdd()}
        accessibilityRole="button"
        accessibilityLabel={routine ? `Open ${routine.name}` : "Create your skin routine"}
      >
        <View className="flex-row items-center mt-2">
          <View className="flex-1 pr-2">
            {routine && progress ? (
              <>
                <View className="flex-row items-center gap-2">
                  <View className="items-center justify-center rounded-full" style={{ width: 26, height: 26, backgroundColor: `${color}26` }}>
                    <PeriodIcon size={14} color={color} />
                  </View>
                  <Text style={{ color, fontSize: 12.5, fontWeight: "800" }}>
                    {routine.timeOfDay === "evening" ? "Evening" : "Morning"}
                  </Text>
                </View>
                <Text numberOfLines={2} style={{ color: theme.foreground, fontSize: 22, fontWeight: "800", lineHeight: 27, marginTop: 6 }}>
                  {routine.name}
                </Text>
                <Text style={{ color: allDone ? green : theme.muted, fontSize: 13, fontWeight: allDone ? "800" : "400", marginTop: 3 }}>
                  {allDone ? "All steps done today. Nice work!" : `${progress.done} of ${progress.total} steps done`}
                </Text>

                <View className="rounded-full overflow-hidden mt-3" style={{ height: 7, backgroundColor: `${color}26`, maxWidth: 190 }}>
                  <View style={{ width: `${pct}%`, height: 7, backgroundColor: allDone ? green : color, borderRadius: 4 }} />
                </View>
              </>
            ) : (
              <>
                <Text style={{ color: theme.foreground, fontSize: 22, fontWeight: "800", lineHeight: 27, marginTop: 2 }}>
                  Build your skin routine
                </Text>
                <Text style={{ color: theme.muted, fontSize: 13, lineHeight: 19, marginTop: 4 }}>
                  Pick the products you use and tick them off each day.
                </Text>
              </>
            )}
          </View>
          <RoutineArt green={green} width={118} height={96} />
        </View>
      </Pressable>

      {/* Next step hint */}
      {routine && next ? (
        <Pressable
          onPress={onOpen}
          accessibilityRole="button"
          accessibilityLabel={`Next step: ${next.productName}`}
          className="flex-row items-center mt-4 rounded-2xl px-3"
          style={{ height: 58, backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }}
        >
          <ProductTile category={next.productCategory} size={38} />
          <View className="flex-1 mx-3">
            <Text style={{ color: theme.muted, fontSize: 10.5, fontWeight: "800", letterSpacing: 0.8 }}>NEXT STEP</Text>
            <Text numberOfLines={1} style={{ color: theme.foreground, fontSize: 14, fontWeight: "800" }}>{next.productName}</Text>
          </View>
        </Pressable>
      ) : null}

      <View className="flex-row items-center justify-between mt-4">
        <Pressable
          onPress={routine ? onOpen : () => onAdd()}
          accessibilityRole="button"
          className="flex-row items-center gap-2 rounded-full px-5"
          style={{ height: 44, backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }}
        >
          <Text style={{ color: theme.foreground, fontWeight: "800", fontSize: 14 }}>{routine ? "View Routine" : "Create Routine"}</Text>
          <ArrowRight size={16} color={theme.foreground} />
        </Pressable>
        {quota.badge ? <QuotaBadge quota={quota} onPress={onPremium} /> : null}
      </View>

      {routines.length > 1 ? (
        <Text style={{ color: theme.muted, fontSize: 12, marginTop: 10 }}>
          You have {routines.length} routines. Open Routine to see them all.
        </Text>
      ) : null}
    </LinearGradient>
  );
}
