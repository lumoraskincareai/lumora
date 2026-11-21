import React from "react";
import { View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { Text } from "../ui/Text";

/** A circular progress ring with "done/total" in the middle. */
export function ProgressRing({
  done,
  total,
  color,
  track,
  textColor,
  size = 84,
  stroke = 9,
}: {
  done: number;
  total: number;
  color: string;
  track: string;
  textColor: string;
  size?: number;
  stroke?: number;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = total > 0 ? Math.min(1, done / total) : 0;

  return (
    <View
      style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}
      accessibilityRole="progressbar"
      accessibilityLabel={`${done} of ${total} steps done`}
      accessibilityValue={{ min: 0, max: total, now: done }}
    >
      <Svg width={size} height={size} style={{ position: "absolute", transform: [{ rotate: "-90deg" }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${c * pct} ${c}`}
        />
      </Svg>
      <Text style={{ color: textColor, fontSize: size * 0.27, fontWeight: "800" }}>
        {done}
        <Text style={{ color: textColor, fontSize: size * 0.17, fontWeight: "600", opacity: 0.6 }}>/{total}</Text>
      </Text>
    </View>
  );
}
