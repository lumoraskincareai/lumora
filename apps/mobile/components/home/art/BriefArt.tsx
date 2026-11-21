import React from "react";
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Stop } from "react-native-svg";

const star = (cx: number, cy: number, r: number) =>
  `M ${cx} ${cy - r} L ${cx + r * 0.3} ${cy - r * 0.3} L ${cx + r} ${cy} L ${cx + r * 0.3} ${cy + r * 0.3} L ${cx} ${cy + r} L ${cx - r * 0.3} ${cy + r * 0.3} L ${cx - r} ${cy} L ${cx - r * 0.3} ${cy - r * 0.3} Z`;

/** A sun with a cloud by day, a moon with stars by night. Drawn in code. */
export function BriefArt({ part, width = 120, height = 100 }: { part: "day" | "night"; width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 120 100">
      <Defs>
        <LinearGradient id="sun" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFE58A" />
          <Stop offset="1" stopColor="#F59E0B" />
        </LinearGradient>
        <LinearGradient id="moon" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFF7D6" />
          <Stop offset="1" stopColor="#F5D36B" />
        </LinearGradient>
        <LinearGradient id="cloud" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" />
          <Stop offset="1" stopColor="#E6EEF8" />
        </LinearGradient>
      </Defs>

      {part === "day" ? (
        <G>
          <Circle cx={72} cy={38} r={34} fill="#FFD166" opacity={0.25} />
          <G stroke="#F59E0B" strokeWidth={3.5} strokeLinecap="round">
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (Math.PI / 4) * i;
              return (
                <Line
                  key={i}
                  x1={72 + Math.cos(a) * 26}
                  y1={38 + Math.sin(a) * 26}
                  x2={72 + Math.cos(a) * 34}
                  y2={38 + Math.sin(a) * 34}
                />
              );
            })}
          </G>
          <Circle cx={72} cy={38} r={20} fill="url(#sun)" />
          <Circle cx={66} cy={32} r={6} fill="#FFFFFF" opacity={0.35} />
        </G>
      ) : (
        <G>
          <Circle cx={72} cy={38} r={34} fill="#FFFFFF" opacity={0.12} />
          <Path d="M 82 18 A 22 22 0 1 0 90 56 A 17 17 0 1 1 82 18 Z" fill="url(#moon)" />
          <Path d={star(104, 20, 6)} fill="#FFFFFF" />
          <Path d={star(40, 30, 4)} fill="#FFFFFF" opacity={0.85} />
          <Path d={star(108, 62, 3.5)} fill="#FFE58A" />
          <Path d={star(30, 12, 3)} fill="#FFE58A" opacity={0.8} />
        </G>
      )}

      {/* cloud */}
      <G>
        <Path
          d="M 22 82 C 10 82 6 66 20 63 C 22 50 42 48 48 60 C 60 54 74 62 70 74 C 80 74 82 88 70 88 L 26 88 C 22 88 20 85 22 82 Z"
          fill="url(#cloud)"
        />
      </G>
    </Svg>
  );
}
