import React from "react";
import { Pressable, View } from "react-native";
import { Check } from "lucide-react-native";
import { Text } from "../ui/Text";
import { useTheme } from "../../src/theme/ThemeContext";
import { selectionHaptic } from "../../src/lib/haptics";
import { iconFor, toneFor } from "./icons";

interface Props {
  label: string;
  /** A small second line, e.g. "Just the basics". */
  description?: string;
  icon?: string;
  selected: boolean;
  onPress: () => void;
  /** checkbox for pick-any lists, radio for pick-one (like the budget presets). */
  role?: "checkbox" | "radio";
}

/**
 * A half-width answer tile for short lists where a full card would be too tall.
 * Lay them out with <ChoiceGrid> so every row lines up.
 */
export function ChoiceChip({ label, description, icon, selected, onPress, role = "checkbox" }: Props) {
  const { theme } = useTheme();
  const Icon = iconFor(icon);
  const tone = toneFor(icon, theme.primary);

  return (
    <Pressable
      onPress={() => {
        selectionHaptic();
        onPress();
      }}
      accessibilityRole={role}
      accessibilityState={role === "radio" ? { selected } : { checked: selected }}
      accessibilityLabel={description ? `${label}. ${description}` : label}
      className="flex-row items-center rounded-2xl px-3"
      style={{
        width: "48.5%",
        minHeight: description ? 68 : 58,
        paddingVertical: 10,
        justifyContent: Icon ? "flex-start" : "center",
        borderWidth: selected ? 1.5 : 1,
        borderColor: selected ? theme.primary : theme.border,
        backgroundColor: selected ? theme.primaryLight : theme.card,
      }}
    >
      {Icon && (
        <View
          className="items-center justify-center rounded-xl mr-2.5"
          style={{ width: 34, height: 34, backgroundColor: selected ? tone : `${tone}1F` }}
        >
          <Icon size={17} color={selected ? "#FFFFFF" : tone} />
        </View>
      )}
      <View className={Icon ? "flex-1" : undefined}>
        <Text
          className={Icon ? "text-sm font-semibold" : "text-[16px] font-semibold"}
          numberOfLines={1}
          style={{ color: selected ? theme.primary : theme.foreground }}
        >
          {label}
        </Text>
        {!!description && (
          <Text className="text-[11px] mt-0.5" numberOfLines={1} style={{ color: theme.muted }}>
            {description}
          </Text>
        )}
      </View>
      {selected && Icon && <Check size={16} color={theme.primary} strokeWidth={3} />}
    </Pressable>
  );
}

/** Two equal columns of ChoiceChips. */
export function ChoiceGrid({ children }: { children: React.ReactNode }) {
  return <View className="flex-row flex-wrap justify-between" style={{ rowGap: 10 }}>{children}</View>;
}
