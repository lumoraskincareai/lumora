import React from "react";
import Svg, { Circle, Ellipse, G, Path, Rect } from "react-native-svg";
import { iconColors } from "../../src/theme/iconColors";
import type { StepId } from "../../src/lib/onboardingSteps";

// One small flat illustration per onboarding question, in the same style as
// components/home/art. Colours are fixed (iconColors), like the home art.
// All drawn on a 120x96 canvas.

const C = iconColors;
const W = "#FFFFFF";

const sparkle = (cx: number, cy: number, r: number) =>
  `M ${cx} ${cy - r} L ${cx + r * 0.28} ${cy - r * 0.28} L ${cx + r} ${cy} L ${cx + r * 0.28} ${cy + r * 0.28} L ${cx} ${cy + r} L ${cx - r * 0.28} ${cy + r * 0.28} L ${cx - r} ${cy} L ${cx - r * 0.28} ${cy - r * 0.28} Z`;

const drop = (cx: number, top: number, w: number, h: number) =>
  `M ${cx} ${top} C ${cx + w * 0.15} ${top + h * 0.25} ${cx + w / 2} ${top + h * 0.45} ${cx + w / 2} ${top + h * 0.68} ` +
  `C ${cx + w / 2} ${top + h * 0.88} ${cx + w * 0.27} ${top + h} ${cx} ${top + h} ` +
  `C ${cx - w * 0.27} ${top + h} ${cx - w / 2} ${top + h * 0.88} ${cx - w / 2} ${top + h * 0.68} ` +
  `C ${cx - w / 2} ${top + h * 0.45} ${cx - w * 0.15} ${top + h * 0.25} ${cx} ${top} Z`;

/** Soft blob and confetti behind every illustration, in the step's main colour. */
function Backdrop({ tone }: { tone: string }) {
  return (
    <G>
      <Path
        d="M 22 50 C 18 26 40 10 62 12 C 88 14 106 30 102 54 C 98 78 76 90 54 86 C 32 82 25 70 22 50 Z"
        fill={tone}
        opacity={0.14}
      />
      <Circle cx={14} cy={24} r={3} fill={tone} opacity={0.5} />
      <Circle cx={108} cy={80} r={2.5} fill={tone} opacity={0.45} />
      <Path d={sparkle(104, 18, 6)} fill={C.amber} />
      <Path d={sparkle(16, 78, 4.5)} fill={tone} opacity={0.7} />
    </G>
  );
}

function Face({ tone }: { tone: string }) {
  // A smiling face with a droplet: skin type.
  return (
    <G>
      <Circle cx={56} cy={50} r={27} fill="#F7D9C4" />
      <Ellipse cx={45} cy={56} rx={5} ry={3} fill={C.pink} opacity={0.35} />
      <Ellipse cx={67} cy={56} rx={5} ry={3} fill={C.pink} opacity={0.35} />
      <Circle cx={47} cy={46} r={2.6} fill="#2A1620" />
      <Circle cx={65} cy={46} r={2.6} fill="#2A1620" />
      <Path d="M 48 59 C 52 64 60 64 64 59" stroke="#2A1620" strokeWidth={2.4} strokeLinecap="round" fill="none" />
      <Path d={drop(86, 20, 18, 26)} fill={tone} />
      <Ellipse cx={82} cy={36} rx={2.5} ry={4} fill={W} opacity={0.6} />
    </G>
  );
}

function Question({ tone }: { tone: string }) {
  return (
    <G>
      <Rect x={30} y={18} width={52} height={44} rx={14} fill={tone} />
      <Path d="M 44 60 L 40 74 L 56 62 Z" fill={tone} />
      <Path
        d="M 49 33 C 49 26 63 26 63 33 C 63 39 56 39 56 45"
        stroke={W}
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
      <Circle cx={56} cy={52} r={2.8} fill={W} />
      <Circle cx={88} cy={66} r={10} fill={C.purple} />
      <Path d="M 84 66 L 87 69 L 93 63" stroke={W} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </G>
  );
}

function Shield({ tone, alert }: { tone: string; alert?: boolean }) {
  return (
    <G>
      <Path d="M 58 14 L 82 23 L 82 46 C 82 62 72 74 58 82 C 44 74 34 62 34 46 L 34 23 Z" fill={tone} />
      <Path d="M 58 22 L 75 28 L 75 46 C 75 58 68 67 58 73 Z" fill={W} opacity={0.22} />
      {alert ? (
        <G>
          <Rect x={55.5} y={34} width={5} height={20} rx={2.5} fill={W} />
          <Circle cx={58} cy={62} r={3} fill={W} />
        </G>
      ) : (
        <Path d="M 47 48 L 55 56 L 70 39" stroke={W} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill="none" />
      )}
    </G>
  );
}

function Magnifier({ tone }: { tone: string }) {
  return (
    <G>
      <Circle cx={52} cy={44} r={24} fill={W} stroke={tone} strokeWidth={6} />
      <Circle cx={45} cy={40} r={4} fill={C.pink} opacity={0.8} />
      <Circle cx={58} cy={50} r={3} fill={C.amber} opacity={0.8} />
      <Circle cx={56} cy={35} r={2.2} fill={C.purple} opacity={0.7} />
      <Path d="M 70 62 L 86 78" stroke={tone} strokeWidth={9} strokeLinecap="round" />
    </G>
  );
}

function Spots({ tone }: { tone: string }) {
  return (
    <G>
      <Circle cx={56} cy={50} r={30} fill="#F7D9C4" />
      <Circle cx={46} cy={40} r={6} fill={C.pink} opacity={0.75} />
      <Circle cx={46} cy={40} r={2} fill={W} />
      <Circle cx={66} cy={56} r={5} fill={tone} opacity={0.8} />
      <Circle cx={66} cy={56} r={1.6} fill={W} />
      <Circle cx={60} cy={34} r={2.4} fill="#2A1620" opacity={0.6} />
      <Circle cx={44} cy={60} r={2} fill="#2A1620" opacity={0.6} />
      <Circle cx={70} cy={42} r={2} fill="#2A1620" opacity={0.6} />
    </G>
  );
}

function NoFlower({ tone }: { tone: string }) {
  const petal = (a: number) => {
    const r = (a * Math.PI) / 180;
    return <Circle key={a} cx={56 + 13 * Math.cos(r)} cy={46 + 13 * Math.sin(r)} r={10} fill={C.pink} />;
  };
  return (
    <G>
      <Path d="M 56 58 L 56 84" stroke={C.green} strokeWidth={4} strokeLinecap="round" />
      <Ellipse cx={64} cy={74} rx={8} ry={4} fill={C.green} transform="rotate(-30 64 74)" />
      {[0, 72, 144, 216, 288].map(petal)}
      <Circle cx={56} cy={46} r={8} fill={C.amber} />
      <Circle cx={56} cy={48} r={34} fill="none" stroke={tone} strokeWidth={6} />
      <Path d="M 32 72 L 80 24" stroke={tone} strokeWidth={6} strokeLinecap="round" />
    </G>
  );
}

function CareHeart({ tone }: { tone: string }) {
  return (
    <G>
      <Path
        d="M 56 80 C 30 64 22 50 22 38 C 22 26 31 18 41 18 C 48 18 53 22 56 27 C 59 22 64 18 71 18 C 81 18 90 26 90 38 C 90 50 82 64 56 80 Z"
        fill={C.pink}
      />
      <Path d="M 37 30 C 33 32 31 36 31 40" stroke={W} strokeWidth={3} strokeLinecap="round" fill="none" opacity={0.6} />
      <Circle cx={84} cy={68} r={13} fill={tone} />
      <Rect x={81.5} y={61} width={5} height={14} rx={1.5} fill={W} />
      <Rect x={77} y={65.5} width={14} height={5} rx={1.5} fill={W} />
    </G>
  );
}

function SunSwatches() {
  const tones = ["#F5DACB", "#E9C29F", "#C98B5C", "#8D5A3B", "#5A3624"];
  return (
    <G>
      <Circle cx={56} cy={34} r={15} fill={C.amber} />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
        const r = (a * Math.PI) / 180;
        return (
          <Path
            key={a}
            d={`M ${56 + 20 * Math.cos(r)} ${34 + 20 * Math.sin(r)} L ${56 + 26 * Math.cos(r)} ${34 + 26 * Math.sin(r)}`}
            stroke={C.amber}
            strokeWidth={3.5}
            strokeLinecap="round"
          />
        );
      })}
      {tones.map((t, i) => (
        <Circle key={t} cx={24 + i * 16} cy={76} r={8} fill={t} stroke={W} strokeWidth={2} />
      ))}
    </G>
  );
}

function Cake({ tone }: { tone: string }) {
  return (
    <G>
      <Rect x={30} y={50} width={52} height={30} rx={8} fill={tone} />
      <Path d="M 30 60 C 36 66 42 54 48 60 C 54 66 60 54 66 60 C 72 66 78 54 82 60 L 82 56 C 82 52 79 50 76 50 L 36 50 C 33 50 30 52 30 56 Z" fill={W} opacity={0.85} />
      {[42, 56, 70].map((x, i) => (
        <G key={x}>
          <Rect x={x - 2.5} y={32} width={5} height={18} rx={2} fill={[C.pink, C.teal, C.amber][i]} />
          <Path d={drop(x, 20, 7, 11)} fill={C.amber} />
        </G>
      ))}
    </G>
  );
}

function Target({ tone }: { tone: string }) {
  return (
    <G>
      <Circle cx={54} cy={50} r={30} fill={W} stroke={tone} strokeWidth={5} />
      <Circle cx={54} cy={50} r={19} fill={tone} opacity={0.3} />
      <Circle cx={54} cy={50} r={9} fill={tone} />
      <Path d="M 54 50 L 88 18" stroke="#2A1620" strokeWidth={3} strokeLinecap="round" />
      <Path d="M 88 18 L 80 18 L 86 12 Z M 88 18 L 88 26 L 94 20 Z" fill={C.pink} />
    </G>
  );
}

function Wallet({ tone }: { tone: string }) {
  return (
    <G>
      <Circle cx={74} cy={22} r={11} fill={C.amber} />
      <Circle cx={74} cy={22} r={6.5} fill="none" stroke={W} strokeWidth={2} opacity={0.7} />
      <Circle cx={88} cy={36} r={9} fill={C.amber} opacity={0.85} />
      <Rect x={26} y={36} width={60} height={42} rx={10} fill={tone} />
      <Path d="M 26 46 C 26 40 30 36 36 36 L 76 36 L 70 28 L 38 30 Z" fill={tone} opacity={0.6} />
      <Rect x={64} y={50} width={26} height={16} rx={6} fill={W} />
      <Circle cx={72} cy={58} r={3} fill={tone} />
    </G>
  );
}

function Clipboard({ tone }: { tone: string }) {
  return (
    <G>
      <Rect x={32} y={18} width={48} height={64} rx={10} fill={W} stroke={tone} strokeWidth={3} />
      <Rect x={45} y={12} width={22} height={12} rx={5} fill={tone} />
      {[38, 52, 66].map((y, i) => (
        <G key={y}>
          <Circle cx={44} cy={y} r={4.5} fill={[C.pink, C.teal, C.purple][i]} />
          <Path d={`M 42 ${y} L 43.8 ${y + 1.8} L 46.5 ${y - 1.5}`} stroke={W} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          <Rect x={53} y={y - 2.5} width={i === 1 ? 16 : 20} height={5} rx={2.5} fill={tone} opacity={0.3} />
        </G>
      ))}
    </G>
  );
}

const ART: Record<StepId, { tone: string; draw: (tone: string) => React.ReactNode }> = {
  skinType: { tone: C.blue, draw: (t) => <Face tone={t} /> },
  quiz: { tone: C.pink, draw: (t) => <Question tone={t} /> },
  sensitivity: { tone: C.green, draw: (t) => <Shield tone={t} /> },
  concerns: { tone: C.teal, draw: (t) => <Magnifier tone={t} /> },
  acneType: { tone: C.pink, draw: (t) => <Spots tone={t} /> },
  sensitivities: { tone: "#EF4444", draw: (t) => <NoFlower tone={t} /> },
  situations: { tone: C.teal, draw: (t) => <CareHeart tone={t} /> },
  skinTone: { tone: C.amber, draw: () => <SunSwatches /> },
  ageRange: { tone: C.purple, draw: (t) => <Cake tone={t} /> },
  goals: { tone: C.pink, draw: (t) => <Target tone={t} /> },
  budget: { tone: C.green, draw: (t) => <Wallet tone={t} /> },
  summary: { tone: C.purple, draw: (t) => <Clipboard tone={t} /> },
};

/** The illustration at the top of an onboarding question. Decorative only. */
export function StepArt({ step, height = 96 }: { step: StepId; height?: number }) {
  const art = ART[step];
  if (!art) return null;
  return (
    <Svg width={height * 1.25} height={height} viewBox="0 0 120 96" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Backdrop tone={art.tone} />
      {art.draw(art.tone)}
    </Svg>
  );
}
