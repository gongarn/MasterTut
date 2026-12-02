import {
  fontPairs,
  heroStyles,
  layouts,
  projectsLayouts,
  sectionNames,
  type DesignOverride,
  type FontPair,
  type HeroStyle,
  type Layout,
  type PaletteName,
  type ProjectsLayout,
  type SectionName,
} from "@/lib/schema/site";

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

export type PageSection = "hero" | "projects" | SectionName | "contacts";

/** Layouts own their palette family: portfolio stays dark, trust and price stay light. */
const layoutPalettes: Record<Layout, readonly PaletteName[]> = {
  portfolio: ["graphite", "olive"],
  trust: ["concrete", "workblue"],
  price: ["workblue", "concrete"],
};

export type ResolvedDesign = {
  layout: Layout;
  palette: PaletteName;
  fontPair: FontPair;
  accentHue: number;
  projectsLayout: ProjectsLayout;
  heroStyle: HeroStyle;
  /** Full page order: hero first, projects second, contacts last. */
  sectionOrder: PageSection[];
};

export function resolveDesign(slug: string, override: DesignOverride = {}): ResolvedDesign {
  const layout = override.layout ?? pick(layouts, hashInt(`${slug}:layout`));
  const palette = override.palette ?? pick(layoutPalettes[layout], hashInt(`${slug}:palette`));
  const middle = override.sectionOrder ?? shuffleStable(sectionNames, hashInt(`${slug}:sectionOrder`));
  return {
    layout,
    palette,
    fontPair: override.fontPair ?? pick(fontPairs, hashInt(`${slug}:fontPair`)),
    accentHue: override.accentHue ?? hashInt(`${slug}:accentHue`) % 360,
    projectsLayout: override.projectsLayout ?? (layout === "price" ? "slider" : pick(projectsLayouts, hashInt(`${slug}:projectsLayout`))),
    heroStyle: override.heroStyle ?? pick(heroStyles, hashInt(`${slug}:heroStyle`)),
    sectionOrder: ["hero", "projects", ...middle, "contacts"],
  };
}
