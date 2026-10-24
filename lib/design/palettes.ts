import type { PaletteName } from "@/lib/schema/site";

export const paletteTokens: Record<PaletteName, Record<string, string>> = {
  graphite: { bg: "#0F1215", surface: "#171B20", text: "#F2F4F5", muted: "#9AA4AC", accent: "#22C3A6" },
  concrete: { bg: "#F5F1EA", surface: "#FFFFFF", text: "#1C1917", muted: "#6B6259", accent: "#C2410C" },
  workblue: { bg: "#F4F7FB", surface: "#FFFFFF", text: "#0B1B2B", muted: "#5B7085", accent: "#1D4ED8" },
  olive: { bg: "#14150F", surface: "#1D1F16", text: "#F1F2E8", muted: "#A3A78F", accent: "#C8D92E" },
};
