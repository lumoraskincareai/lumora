import React, { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { CalendarDays, X } from "lucide-react-native";
import { Text, TextInput } from "../ui/Text";
import { formatDate, parseTypedDate, type DatePreset } from "../../src/lib/shelfDetails";
import type { Palette } from "../../src/theme/palettes";

/**
 * A date made of quick choices ("Today", "1 month ago", "In 6 months") plus a typed YYYY-MM-DD, so no
 * date picker is needed. Shows the chosen date and lets it be cleared.
 */
export function DateField({
  theme,
  label,
  value,
  presets,
  onChange,
}: {
  theme: Palette;
  label: string;
  value: string | null;
  presets: DatePreset[];
  onChange: (iso: string | null) => void;
}) {
  const [typing, setTyping] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState(false);

  const applyTyped = () => {
    const iso = parseTypedDate(text);
    if (!iso) {
      setError(true);
      return;
    }
    setError(false);
    setTyping(false);
    setText("");
    onChange(iso);
  };

  const chip = (key: string, text: string, active: boolean, onPress: () => void) => (
    <Pressable
      key={key}
      onPress={onPress}
      accessibilityRole="button"
      className="rounded-full px-3.5 mr-2"
      style={{
        height: 36,
        justifyContent: "center",
        backgroundColor: active ? theme.primary : theme.card,
        borderWidth: 1,
        borderColor: active ? theme.primary : theme.border,
      }}
    >
      <Text style={{ color: active ? "#fff" : theme.foreground, fontSize: 13, fontWeight: "700" }}>{text}</Text>
    </Pressable>
  );

  const shown = formatDate(value);

  return (
    <View>
      <View className="flex-row items-center justify-between mb-2">
        <Text style={{ color: theme.foreground, fontSize: 13.5, fontWeight: "700" }}>{label}</Text>
        {shown ? (
          <Pressable onPress={() => onChange(null)} hitSlop={8} accessibilityRole="button" accessibilityLabel={`Clear ${label}`} className="flex-row items-center gap-1">
            <CalendarDays size={14} color={theme.primary} />
            <Text style={{ color: theme.primary, fontSize: 13, fontWeight: "800" }}>{shown}</Text>
            <X size={14} color={theme.muted} />
          </Pressable>
        ) : (
          <Text style={{ color: theme.muted, fontSize: 12.5 }}>Not set</Text>
        )}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {presets.map((p) => chip(p.label, p.label, value === p.iso, () => onChange(p.iso)))}
        {chip("typed", "Pick a date", typing, () => setTyping((t) => !t))}
      </ScrollView>
      {typing ? (
        <View className="mt-2">
          <View className="flex-row items-center gap-2">
            <TextInput
              value={text}
              onChangeText={(t) => {
                setText(t);
                setError(false);
              }}
              onSubmitEditing={applyTyped}
              placeholder="YYYY-MM-DD, e.g. 2026-05-12"
              placeholderTextColor={theme.muted}
              keyboardType="numbers-and-punctuation"
              returnKeyType="done"
              className="flex-1 rounded-xl px-3.5 py-3 text-sm"
              style={{ borderWidth: 1, borderColor: error ? "#EF4444" : theme.border, backgroundColor: theme.background, color: theme.foreground }}
            />
            <Pressable onPress={applyTyped} accessibilityRole="button" className="rounded-xl px-4 items-center justify-center" style={{ height: 46, backgroundColor: theme.primary }}>
              <Text style={{ color: "#fff", fontWeight: "800", fontSize: 13.5 }}>Set</Text>
            </Pressable>
          </View>
          {error ? <Text style={{ color: "#EF4444", fontSize: 12, marginTop: 4 }}>That isn&apos;t a real date. Use the form 2026-05-12.</Text> : null}
        </View>
      ) : null}
    </View>
  );
}
