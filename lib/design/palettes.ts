import type { PaletteName } from "@/lib/schema/site";

export const paletteTokens: Record<PaletteName, Record<string, string>> = {
  graphite: { bg: "#0F1215", surface: "#171B20", text: "#F2F4F5", muted: "#9AA4AC", accent: "#22C3A6", line: "rgba(242,244,245,0.12)" },
  concrete: { bg: "#F5F1EA", surface: "#FFFFFF", text: "#1C1917", muted: "#6B6259", accent: "#C2410C", line: "rgba(28,25,23,0.12)" },
  workblue: { bg: "#F4F7FB", surface: "#FFFFFF", text: "#0B1B2B", muted: "#5B7085", accent: "#1D4ED8", line: "rgba(11,27,43,0.12)" },
  olive: { bg: "#14150F", surface: "#1D1F16", text: "#F1F2E8", muted: "#A3A78F", accent: "#C8D92E", line: "rgba(241,242,232,0.14)" },
};

export const darkPalettes: Record<PaletteName, boolean> = {
  graphite: true,
  concrete: false,
  workblue: false,
  olive: true,
};
