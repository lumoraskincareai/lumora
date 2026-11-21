import React from "react";
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from "react-native-svg";

const sparkle = (cx: number, cy: number, r: number) =>
  `M ${cx} ${cy - r} L ${cx + r * 0.28} ${cy - r * 0.28} L ${cx + r} ${cy} L ${cx + r * 0.28} ${cy + r * 0.28} L ${cx} ${cy + r} L ${cx - r * 0.28} ${cy + r * 0.28} L ${cx - r} ${cy} L ${cx - r * 0.28} ${cy - r * 0.28} Z`;

/** A gold crown with sparkles, drawn in code. */
export function PremiumArt({ width = 150, height = 130 }: { width?: number; height?: number }) {
  return (
    <Svg width={width} height={height} viewBox="0 0 150 130">
      <Defs>
        <LinearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFE08A" />
          <Stop offset="0.55" stopColor="#F7B733" />
          <Stop offset="1" stopColor="#E08E0B" />
        </LinearGradient>
        <LinearGradient id="goldDark" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F7B733" />
          <Stop offset="1" stopColor="#C77A00" />
        </LinearGradient>
      </Defs>

      <Circle cx={75} cy={70} r={52} fill="#FFFFFF" opacity={0.18} />
      <Circle cx={75} cy={70} r={38} fill="#FFFFFF" opacity={0.16} />

      {/* crown body */}
      <Path
        d="M 35 92 L 28 52 L 52 70 L 75 38 L 98 70 L 122 52 L 115 92 Z"
        fill="url(#gold)"
        stroke="#FFF3C4"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      {/* band */}
      <Path d="M 34 92 L 116 92 L 113 106 C 112 109 110 110 107 110 L 43 110 C 40 110 38 109 37 106 Z" fill="url(#goldDark)" stroke="#FFF3C4" strokeWidth={1.5} strokeLinejoin="round" />
      {/* jewels */}
      <Circle cx={75} cy={30} r={6} fill="#FF6B9A" stroke="#FFF3C4" strokeWidth={1.5} />
      <Circle cx={26} cy={48} r={5} fill="#7DD3FC" stroke="#FFF3C4" strokeWidth={1.5} />
      <Circle cx={124} cy={48} r={5} fill="#86EFAC" stroke="#FFF3C4" strokeWidth={1.5} />
      <Circle cx={75} cy={99} r={4} fill="#FFF3C4" />
      <Circle cx={55} cy={99} r={3} fill="#FFF3C4" opacity={0.8} />
      <Circle cx={95} cy={99} r={3} fill="#FFF3C4" opacity={0.8} />

      {/* sparkles */}
      <Path d={sparkle(18, 22, 8)} fill="#FFFFFF" />
      <Path d={sparkle(134, 24, 6)} fill="#FFFFFF" opacity={0.9} />
      <Path d={sparkle(130, 100, 5)} fill="#FFE08A" />
    </Svg>
  );
}
