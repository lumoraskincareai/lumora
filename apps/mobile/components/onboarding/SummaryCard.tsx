import React from "react";
import { Pressable, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Pencil, Plus, Sparkles } from "lucide-react-native";
import { Text } from "../ui/Text";
import { useTheme } from "../../src/theme/ThemeContext";
import { iconFor, toneFor } from "./icons";

export interface SummaryRow {
  label: string;
  /** Lucide icon name from icons.ts; its colour comes from toneFor(). */
  icon: string;
  /** What was answered, one chip each; empty when the question was skipped. */
  values: string[];
  /** A colour dot shown in the chip, for the skin tone. */
  swatch?: string;
}

interface Props {
  title: string;
  /** The section's colour, as used on the question screens. */
  tone: string;
  icon: string;
  rows: SummaryRow[];
  onEdit: () => void;
}

/** One section of the final recap: coloured header, one row per answer, tap to change. */
export function SummaryCard({ title, tone, icon, rows, onEdit }: Props) {
  const { theme } = useTheme();
  const HeaderIcon = iconFor(icon);

  return (
    <View
      className="rounded-3xl overflow-hidden"
      style={{ backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border }}
    >
      <View className="flex-row items-center px-4 py-3" style={{ backgroundColor: `${tone}1A` }}>
        <View
          className="items-center justify-center rounded-xl mr-2.5"
          style={{ width: 32, height: 32, backgroundColor: tone }}
        >
          {HeaderIcon && <HeaderIcon size={17} color="#FFFFFF" />}
        </View>
        <Text className="text-[15px] font-bold flex-1" style={{ color: theme.foreground }}>
          {title}
        </Text>
        <Pressable
          onPress={onEdit}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${title}`}
          className="flex-row items-center rounded-full px-3 py-1.5"
          style={{ backgroundColor: theme.card }}
        >
          <Pencil size={13} color={tone} />
          <Text className="text-[12px] font-semibold ml-1" style={{ color: tone }}>
            Edit
          </Text>
        </Pressable>
      </View>

      <View className="px-4 pb-2 pt-1">
        {rows.map((row, i) => {
          const RowIcon = iconFor(row.icon);
          const rowTone = toneFor(row.icon, tone);
          return (
            <View
              key={row.label}
              className="flex-row py-3"
              style={i > 0 ? { borderTopWidth: 1, borderTopColor: theme.border } : undefined}
            >
              <View
                className="items-center justify-center rounded-lg mr-3"
                style={{ width: 28, height: 28, backgroundColor: `${rowTone}1F` }}
              >
                {RowIcon && <RowIcon size={15} color={rowTone} />}
              </View>
              <View className="flex-1">
                <Text className="text-[12px] mb-1.5" style={{ color: theme.muted }}>
                  {row.label}
                </Text>
                <View className="flex-row flex-wrap" style={{ gap: 6 }}>
                  {row.values.length > 0 ? (
                    row.values.map((value) => (
                      <View
                        key={value}
                        className="flex-row items-center rounded-full px-2.5 py-1"
                        style={{ backgroundColor: `${rowTone}1A` }}
                      >
                        {row.swatch && (
                          <View
                            style={{
                              width: 12,
                              height: 12,
                              borderRadius: 6,
                              marginRight: 5,
                              backgroundColor: row.swatch,
                              borderWidth: 1,
                              borderColor: theme.border,
                            }}
                          />
                        )}
                        <Text className="text-[13px] font-semibold" style={{ color: theme.foreground }}>
                          {value}
                        </Text>
                      </View>
                    ))
                  ) : (
                    <Pressable
                      onPress={onEdit}
                      accessibilityRole="button"
                      accessibilityLabel={`Add ${row.label}`}
                      className="flex-row items-center rounded-full px-2.5 py-1"
                      style={{ borderWidth: 1, borderStyle: "dashed", borderColor: theme.border }}
                    >
                      <Plus size={12} color={theme.muted} />
                      <Text className="text-[12px] ml-1" style={{ color: theme.muted }}>
                        Add
                      </Text>
                    </Pressable>
                  )}
                </View>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** The gradient banner at the top of the recap: how much of the profile is filled in. */
export function SummaryProgress({ answered, total }: { answered: number; total: number }) {
  const { theme } = useTheme();
  const share = total > 0 ? answered / total : 0;
  const complete = answered >= total;

  return (
    <LinearGradient
      colors={theme.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ borderRadius: 24, padding: 18 }}
    >
      <View className="flex-row items-center">
        <View
          className="items-center justify-center rounded-2xl mr-3"
          style={{ width: 44, height: 44, backgroundColor: "rgba(255,255,255,0.22)" }}
        >
          <Sparkles size={22} color="#FFFFFF" />
        </View>
        <View className="flex-1">
          <Text className="text-[17px] font-bold" style={{ color: "#FFFFFF" }}>
            {complete ? "Profile complete!" : `${Math.round(share * 100)}% complete`}
          </Text>
          <Text className="text-[12px] mt-0.5" style={{ color: "rgba(255,255,255,0.88)" }}>
            {complete
              ? "Your matches will be as personal as they get."
              : `${answered} of ${total} answered. More answers, better matches.`}
          </Text>
        </View>
      </View>
      <View className="rounded-full mt-3.5" style={{ height: 6, backgroundColor: "rgba(255,255,255,0.3)" }}>
        <View
          className="rounded-full"
          style={{ height: 6, width: `${Math.min(share, 1) * 100}%`, backgroundColor: "#FFFFFF" }}
        />
      </View>
    </LinearGradient>
  );
}
