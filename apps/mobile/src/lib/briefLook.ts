// Labels and colour tones for the daily brief. No react-native imports (unit-tested in test/).

export type Tone = "good" | "ok" | "warn" | "bad";

export interface Level {
  label: string;
  tone: Tone;
}

// Standard UV index bands, so a raw number reads as meaningful.
export function uvLevel(uv: number): Level {
  if (uv >= 11) return { label: "Extreme", tone: "bad" };
  if (uv >= 8) return { label: "Very high", tone: "bad" };
  if (uv >= 6) return { label: "High", tone: "warn" };
  if (uv >= 3) return { label: "Moderate", tone: "ok" };
  return { label: "Low", tone: "good" };
}

export function aqiLevel(aqi: number): Level {
  if (aqi > 200) return { label: "Very poor", tone: "bad" };
  if (aqi > 150) return { label: "Unhealthy", tone: "bad" };
  if (aqi > 100) return { label: "Poor", tone: "warn" };
  if (aqi > 50) return { label: "Moderate", tone: "ok" };
  return { label: "Good", tone: "good" };
}

/** Humidity bands for skin: very dry air pulls moisture out, very humid feels heavy. */
export function humidityLevel(pct: number): Level {
  if (pct < 30) return { label: "Very dry", tone: "bad" };
  if (pct < 40) return { label: "Dry", tone: "warn" };
  if (pct <= 60) return { label: "Comfortable", tone: "good" };
  if (pct <= 75) return { label: "Humid", tone: "ok" };
  return { label: "Very humid", tone: "warn" };
}

/** Day art from 05:00 to 17:59, night art otherwise. */
export function dayPart(date: Date = new Date()): "day" | "night" {
  const h = date.getHours();
  return h >= 5 && h < 18 ? "day" : "night";
}
