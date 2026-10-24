import { fontPairs, layouts, palettes, sectionNames, type DesignOverride, type FontPair, type Layout, type PaletteName, type SectionName } from "@/lib/schema/site";

export function hashInt(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

export function pick<T>(items: readonly T[], n: number): T {
  if (items.length === 0) throw new Error("Cannot pick from an empty list");
  return items[n % items.length];
}

export function shuffleStable<T>(items: readonly T[], seed: number): T[] {
  return items.map((item, index) => ({ item, index, rank: hashInt(`${seed}:${index}`) }))
    .sort((a, b) => a.rank - b.rank || a.index - b.index)
    .map(({ item }) => item);
}

export type ResolvedDesign = Required<DesignOverride> & {
  layout: Layout;
  palette: PaletteName;
  fontPair: FontPair;
  sectionOrder: SectionName[];
};

export function resolveDesign(slug: string, override: DesignOverride = {}): ResolvedDesign {
  return {
    layout: override.layout ?? pick(layouts, hashInt(`${slug}:layout`)),
    palette: override.palette ?? pick(palettes, hashInt(`${slug}:palette`)),
    fontPair: override.fontPair ?? pick(fontPairs, hashInt(`${slug}:fontPair`)),
    accentHue: override.accentHue ?? hashInt(`${slug}:accentHue`) % 360,
    sectionOrder: override.sectionOrder ?? shuffleStable(sectionNames, hashInt(`${slug}:sectionOrder`)),
  };
}
