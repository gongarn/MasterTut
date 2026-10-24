import {
  fontPairs,
  layouts,
  palettes,
  sectionNames,
  verticals,
  type FontPair,
  type Layout,
  type PaletteName,
  type SectionName,
  type Vertical,
} from "@/lib/schema/site";

export const verticalLabels: Record<Vertical, string> = {
  plumber: "Сантехник",
  electrician: "Электрик",
  renovation: "Ремонт квартир",
  ceiling: "Натяжные потолки",
  moving: "Грузоперевозки",
};

export const verticalOptions = verticals.map((value) => ({ value, label: verticalLabels[value] }));

export const layoutLabels: Record<Layout, string> = {
  classic: "Классический",
  bold: "Контрастный",
  minimal: "Минимальный",
};

export const paletteLabels: Record<PaletteName, string> = {
  graphite: "Графит",
  concrete: "Бетон",
  workblue: "Рабочий синий",
  olive: "Олива",
};

export const fontPairLabels: Record<FontPair, string> = {
  "manrope-inter": "Manrope + Inter",
  "rubik-golos": "Rubik + Golos",
  "onest-pt": "Onest + PT Sans",
};

export const sectionLabels: Record<SectionName, string> = {
  services: "Услуги",
  advantages: "Преимущества",
  prices: "Цены",
  works: "Работы",
  reviews: "Отзывы",
  faq: "Вопросы и ответы",
  cta: "Призыв к действию",
};

export const layoutOptions = layouts.map((value) => ({ value, label: layoutLabels[value] }));
export const paletteOptions = palettes.map((value) => ({ value, label: paletteLabels[value] }));
export const fontPairOptions = fontPairs.map((value) => ({ value, label: fontPairLabels[value] }));
export const sectionOptions = sectionNames.map((value) => ({ value, label: sectionLabels[value] }));

const statusLabels: Record<string, string> = {
  draft: "Черновик",
  published: "Опубликован",
  archived: "В архиве",
};

export function statusLabel(status: string): string {
  return statusLabels[status] ?? status;
}

export function verticalLabel(vertical: string): string {
  return verticalLabels[vertical as Vertical] ?? vertical;
}
