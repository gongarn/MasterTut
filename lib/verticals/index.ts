import { renovation } from "./renovation";
import { house } from "./house";
import { roof } from "./roof";
import { window as windowVertical } from "./window";
import { ceiling } from "./ceiling";
import { kitchen } from "./kitchen";
import { plumbingSystem } from "./plumbing_system";
import { well } from "./well";
import type { VerticalConfig } from "./types";

export const verticals: Record<string, VerticalConfig> = {
  renovation,
  house,
  roof,
  window: windowVertical,
  ceiling,
  kitchen,
  plumbing_system: plumbingSystem,
  well,
};

export const verticalLabels = Object.fromEntries(
  Object.entries(verticals).map(([slug, config]) => [slug, config.label]),
) as Record<string, string>;

export const verticalServices = Object.fromEntries(
  Object.entries(verticals).map(([slug, config]) => [slug, config.label.toLocaleLowerCase("ru")]),
) as Record<string, string>;

/** Вертикали T-001, которые ещё могут прийти из кешированной админки или старых скриптов. */
export const legacyVerticalAliases: Record<string, string> = {
  plumber: "plumbing_system",
  electrician: "plumbing_system",
  moving: "house",
};

/** Приводит старое значение к актуальному slug вертикали; неизвестное возвращает как есть. */
export function normalizeVertical(raw: string): string {
  return legacyVerticalAliases[raw] ?? raw;
}

export function getVertical(slug: string): VerticalConfig {
  const config = verticals[slug];
  if (!config) throw new Error(`Неизвестная вертикаль: ${slug}`);
  return config;
}

export { type VerticalConfig } from "./types";
