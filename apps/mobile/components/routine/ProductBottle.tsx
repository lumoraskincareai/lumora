import React from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";
import type { CategoryKind } from "../../src/lib/productCategory";

/**
 * A small flat illustration of the pack a product comes in (pump bottle for a cleanser, dropper for
 * a serum, jar for a moisturiser, tube for sunscreen, ...). Used when a product has no photo.
 */
export function ProductBottle({ kind, color, size = 24 }: { kind: CategoryKind; color: string; size?: number }) {
  const cap = "#FFFFFF";
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40">
      {kind === "cleanser" ? (
        <>
          {/* pump bottle */}
          <Rect x={11} y={17} width={18} height={20} rx={5} fill={color} />
          <Rect x={17} y={13} width={6} height={5} rx={1.5} fill={color} opacity={0.75} />
          <Rect x={15} y={8} width={10} height={5} rx={2} fill={color} opacity={0.9} />
          <Path d="M 24 10 L 31 10" stroke={color} strokeWidth={2.4} strokeLinecap="round" />
          <Rect x={14} y={23} width={12} height={8} rx={2} fill={cap} opacity={0.55} />
        </>
      ) : kind === "toner" ? (
        <>
          {/* slim bottle with cap */}
          <Rect x={13} y={13} width={14} height={24} rx={5} fill={color} />
          <Rect x={16} y={5} width={8} height={8} rx={2} fill={color} opacity={0.8} />
          <Rect x={15} y={21} width={10} height={9} rx={2} fill={cap} opacity={0.55} />
        </>
      ) : kind === "serum" ? (
        <>
          {/* dropper bottle */}
          <Rect x={12} y={18} width={16} height={19} rx={5} fill={color} />
          <Rect x={16} y={14} width={8} height={5} rx={1.5} fill={color} opacity={0.75} />
          <Path d="M 17 14 L 17 9 C 17 5 23 5 23 9 L 23 14 Z" fill={color} opacity={0.9} />
          <Rect x={15} y={24} width={10} height={8} rx={2} fill={cap} opacity={0.55} />
        </>
      ) : kind === "moisturiser" || kind === "mask" ? (
        <>
          {/* jar */}
          <Rect x={8} y={13} width={24} height={7} rx={2.5} fill={color} opacity={0.85} />
          <Rect x={9} y={20} width={22} height={16} rx={5} fill={color} />
          <Rect x={13} y={24} width={14} height={7} rx={2} fill={cap} opacity={0.55} />
        </>
      ) : kind === "sunscreen" || kind === "treatment" ? (
        <>
          {/* squeeze tube, cap at the bottom */}
          <Path d="M 12 6 L 28 6 L 26 30 L 14 30 Z" fill={color} />
          <Rect x={11} y={4} width={18} height={4} rx={1.5} fill={color} opacity={0.75} />
          <Rect x={15} y={30} width={10} height={6} rx={2} fill={color} opacity={0.85} />
          <Circle cx={20} cy={18} r={4} fill={cap} opacity={0.55} />
        </>
      ) : kind === "haircare" ? (
        <>
          {/* shampoo bottle with a flip cap */}
          <Rect x={10} y={14} width={20} height={23} rx={6} fill={color} />
          <Rect x={14} y={8} width={12} height={6} rx={2.5} fill={color} opacity={0.8} />
          <Rect x={14} y={21} width={12} height={9} rx={2} fill={cap} opacity={0.55} />
        </>
      ) : kind === "supplement" ? (
        <>
          {/* pill bottle */}
          <Rect x={11} y={14} width={18} height={23} rx={4} fill={color} />
          <Rect x={10} y={7} width={20} height={8} rx={2.5} fill={color} opacity={0.8} />
          <Rect x={14} y={21} width={12} height={9} rx={2} fill={cap} opacity={0.55} />
        </>
      ) : (
        <>
          {/* plain box */}
          <Rect x={9} y={11} width={22} height={25} rx={5} fill={color} />
          <Rect x={13} y={18} width={14} height={9} rx={2} fill={cap} opacity={0.55} />
        </>
      )}
    </Svg>
  );
}
