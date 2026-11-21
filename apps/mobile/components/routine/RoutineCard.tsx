import React from "react";
import { View, Pressable } from "react-native";
import { Check, Moon, Sun, Trash2 } from "lucide-react-native";
import { Text } from "../ui/Text";
import { ProductTile } from "./ProductTile";
import type { Routine } from "../../src/api/routines";
import type { Palette } from "../../src/theme/palettes";
import { iconColors } from "../../src/theme/iconColors";
import { routineProgress } from "../../src/lib/homeCopy";

/** One routine: header with progress, then a tappable row per step. */
export function RoutineCard({
  theme,
  routine,
  onToggle,
  onDelete,
}: {
  theme: Palette;
  routine: Routine;
  onToggle: (stepId: string, currentlyCompleted: boolean) => void;
  onDelete: () => void;
}) {
  const color = routine.timeOfDay === "morning" ? iconColors.morning : iconColors.evening;
  const Icon = routine.timeOfDay === "morning" ? Sun : Moon;
  const { done, total } = routineProgress(routine);
  const allDone = total > 0 && done === total;
  const steps = [...routine.steps].sort((a, b) => a.stepOrder - b.stepOrder);

  return (
    <View
      style={{
        backgroundColor: theme.card,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: allDone ? `${color}66` : theme.border,
        padding: 16,
      }}
    >
      <View className="flex-row items-center">
        <View
          className="items-center justify-center rounded-2xl"
          style={{ width: 44, height: 44, backgroundColor: allDone ? color : `${color}22` }}
        >
          {allDone ? <Check size={22} color="#fff" strokeWidth={3} /> : <Icon size={22} color={color} />}
        </View>
        <View className="flex-1 mx-3">
          <Text numberOfLines={1} style={{ color: theme.foreground, fontSize: 16, fontWeight: "800" }}>
            {routine.name}
          </Text>
          <Text style={{ color: allDone ? color : theme.muted, fontSize: 12.5, fontWeight: allDone ? "700" : "400", marginTop: 1 }}>
            {allDone ? "All done today" : `${done} of ${total} steps done`}
          </Text>
        </View>
        <Pressable
          onPress={onDelete}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${routine.name}`}
          className="items-center justify-center rounded-full"
          style={{ width: 36, height: 36 }}
        >
          <Trash2 size={17} color={theme.muted} />
        </Pressable>
      </View>

      <View className="rounded-full overflow-hidden mt-3" style={{ height: 6, backgroundColor: `${color}22` }}>
        <View style={{ width: `${total > 0 ? (done / total) * 100 : 0}%`, height: 6, backgroundColor: color, borderRadius: 3 }} />
      </View>

      <View className="mt-2">
        {steps.map((step, idx) => (
          <Pressable
            key={step.id}
            onPress={() => onToggle(step.id, step.completed)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: step.completed }}
            accessibilityLabel={`Step ${idx + 1}: ${step.productName}`}
            className="flex-row items-center py-2.5"
            style={{ borderBottomWidth: idx < steps.length - 1 ? 1 : 0, borderBottomColor: theme.border }}
          >
            <ProductTile category={step.productCategory} size={38} done={step.completed} />
            <View className="flex-1 mx-3">
              <Text
                numberOfLines={2}
                style={{
                  color: step.completed ? theme.muted : theme.foreground,
                  fontSize: 14,
                  fontWeight: "600",
                  textDecorationLine: step.completed ? "line-through" : "none",
                }}
              >
                {step.productName}
              </Text>
              <Text style={{ color: theme.muted, fontSize: 11.5, marginTop: 1 }}>Step {idx + 1}</Text>
            </View>
            <View
              className="items-center justify-center rounded-full"
              style={{
                width: 28,
                height: 28,
                backgroundColor: step.completed ? color : "transparent",
                borderWidth: step.completed ? 0 : 1.5,
                borderColor: theme.border,
              }}
            >
              {step.completed ? <Check size={16} color="#fff" strokeWidth={3} /> : null}
            </View>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
