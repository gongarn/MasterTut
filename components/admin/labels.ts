import {
  fontPairs,
  heroStyles,
  layouts,
  palettes,
  projectsLayouts,
  sectionNames,
  verticals,
  type FontPair,
  type HeroStyle,
  type Layout,
  type PaletteName,
  type ProjectsLayout,
  type SectionName,
  type Vertical,
} from "@/lib/schema/site";
import { verticalLabels as verticalLabelsBySlug } from "@/lib/verticals";

export const verticalLabels = verticalLabelsBySlug as Record<Vertical, string>;

export const verticalOptions = verticals.map((value) => ({ value, label: verticalLabels[value] }));

export const layoutLabels: Record<Layout, string> = {
  portfolio: "Портфолио",
  trust: "Доверие",
  price: "Цена",
};

export const projectsLayoutLabels: Record<ProjectsLayout, string> = {
  grid: "Сетка",
  masonry: "Плитка (masonry)",
  slider: "Слайдер",
};

export const heroStyleLabels: Record<HeroStyle, string> = {
  photo: "Фото объекта",
  numbers: "Цифры",
  price: "Вилка цен",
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
  stages: "Этапы работ",
  prices: "Вилка цен",
  trust: "Гарантии и допуски",
  reviews: "Отзывы",
  faq: "Вопросы и ответы",
  cta: "Призыв к действию",
};

export const layoutOptions = layouts.map((value) => ({ value, label: layoutLabels[value] }));
export const projectsLayoutOptions = projectsLayouts.map((value) => ({ value, label: projectsLayoutLabels[value] }));
export const heroStyleOptions = heroStyles.map((value) => ({ value, label: heroStyleLabels[value] }));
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
