import { iconColors } from "../../src/theme/iconColors";
import {
  Activity,
  Baby,
  Calendar,
  Circle,
  CircleDot,
  Cloud,
  Droplet,
  Droplets,
  Eye,
  Flame,
  Flower2,
  Gauge,
  Heart,
  Hourglass,
  Layers,
  Leaf,
  Moon,
  Pill,
  ShieldAlert,
  ShieldCheck,
  Smile,
  Sparkles,
  Sprout,
  Stethoscope,
  Sun,
  Wind,
  Coins,
  Crown,
  Gem,
  Wallet,
  type LucideIcon,
} from "lucide-react-native";

// onboardingSteps.ts stays free of React, so its options name icons as strings.
const ICONS: Record<string, LucideIcon> = {
  Activity,
  Baby,
  Calendar,
  Circle,
  CircleDot,
  Cloud,
  Droplet,
  Droplets,
  Eye,
  Flame,
  Flower2,
  Gauge,
  Heart,
  Hourglass,
  Layers,
  Leaf,
  Moon,
  Pill,
  ShieldAlert,
  ShieldCheck,
  Smile,
  Sparkles,
  Sprout,
  Stethoscope,
  Sun,
  Wind,
  Coins,
  Crown,
  Gem,
  Wallet,
};

export function iconFor(name: string | undefined): LucideIcon | null {
  return name ? (ICONS[name] ?? null) : null;
}

// Each icon keeps one colour wherever it appears, picked to match what it shows
// (water is blue, sun is amber, plants are green), so every answer list is
// colourful without being random. Fixed, like iconColors, not themed.
const RED = "#EF4444";
const TONES: Record<string, string> = {
  Activity: iconColors.purple,
  Baby: iconColors.amber,
  Calendar: iconColors.blue,
  Circle: iconColors.teal,
  CircleDot: iconColors.pink,
  Cloud: iconColors.blue,
  Coins: iconColors.amber,
  Crown: iconColors.purple,
  Droplet: iconColors.blue,
  Droplets: iconColors.blue,
  Eye: iconColors.purple,
  Flame: RED,
  Flower2: iconColors.pink,
  Gauge: iconColors.amber,
  Gem: iconColors.pink,
  Heart: iconColors.pink,
  Hourglass: iconColors.purple,
  Layers: iconColors.teal,
  Leaf: iconColors.green,
  Moon: iconColors.evening,
  Pill: iconColors.teal,
  ShieldAlert: iconColors.morning,
  ShieldCheck: iconColors.green,
  Smile: iconColors.amber,
  Sparkles: iconColors.pink,
  Sprout: iconColors.green,
  Stethoscope: iconColors.blue,
  Sun: iconColors.amber,
  Wallet: iconColors.green,
  Wind: iconColors.teal,
};

export function toneFor(name: string | undefined, fallback: string): string {
  return (name && TONES[name]) || fallback;
}
