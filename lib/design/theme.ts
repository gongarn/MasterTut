import type { CSSProperties } from "react";
import { paletteTokens } from "@/lib/design/palettes";
import type { ResolvedDesign } from "@/lib/design/seed";

export function siteTheme(design: ResolvedDesign): CSSProperties {
  const palette = paletteTokens[design.palette];
  return {
    "--site-bg": palette.bg,
    "--site-surface": palette.surface,
    "--site-text": palette.text,
    "--site-muted": palette.muted,
    "--site-line": palette.line,
    "--site-accent": `hsl(${design.accentHue} 65% 48%)`,
    "--site-hue": design.accentHue,
  } as CSSProperties;
}
