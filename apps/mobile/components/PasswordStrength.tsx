import React from "react";
import { View } from "react-native";
import { Check } from "lucide-react-native";
import { Text } from "./ui/Text";
import { useTheme } from "../src/theme/ThemeContext";
import { PASSWORD_MIN_LENGTH, passwordRules } from "../src/lib/validation/password";

const SUCCESS = "#16A34A";

const SHORT_LABELS: Record<string, string> = {
  length: `${PASSWORD_MIN_LENGTH}+ characters`,
  letter: "a letter",
  number: "a number",
};

/** One quiet hint line under the password field; each rule ticks off as it's met. */
export function PasswordStrength({ password }: { password: string }) {
  const { theme } = useTheme();
  const results = passwordRules.map((rule) => ({ rule, met: rule.test(password) }));
  const allMet = results.every((r) => r.met);

  if (allMet) {
    return (
      <View className="flex-row items-center mt-2 ml-1" accessibilityLiveRegion="polite">
        <Check size={13} color={SUCCESS} strokeWidth={3} />
        <Text className="text-xs ml-1" style={{ color: SUCCESS, fontWeight: "600" }}>
          Looks good
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-row flex-wrap items-center mt-2 ml-1" accessibilityLiveRegion="polite">
      <Text className="text-xs" style={{ color: theme.muted }}>
        Use{" "}
      </Text>
      {results.map(({ rule, met }, i) => (
        <View
          key={rule.key}
          className="flex-row items-center"
          accessibilityLabel={`${rule.label}: ${met ? "met" : "not met"}`}
        >
          {met && <Check size={12} color={SUCCESS} strokeWidth={3} style={{ marginRight: 2 }} />}
          <Text
            className="text-xs"
            style={{ color: met ? SUCCESS : theme.muted, fontWeight: met ? "600" : "400" }}
          >
            {SHORT_LABELS[rule.key] ?? rule.label}
          </Text>
          {i < results.length - 1 && (
            <Text className="text-xs" style={{ color: theme.muted }}>
              {i === results.length - 2 ? " and " : ", "}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}
