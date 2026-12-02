import { z } from "zod";
import { verticals as verticalConfigs } from "@/lib/verticals";

export const verticalSlugs = Object.keys(verticalConfigs) as [string, ...string[]];
const verticalMessage = { errorMap: () => ({ message: "Выберите направление из списка" }) };
export const verticals = verticalSlugs;
export const layouts = ["portfolio", "trust", "price"] as const;
export const projectsLayouts = ["grid", "masonry", "slider"] as const;
export const heroStyles = ["photo", "numbers", "price"] as const;
export const palettes = ["graphite", "concrete", "workblue", "olive"] as const;
export const fontPairs = ["manrope-inter", "rubik-golos", "onest-pt"] as const;
export const sectionNames = ["services", "stages", "prices", "trust", "reviews", "faq", "cta"] as const;

export const businessSchema = z.object({
  name: z.string().trim().min(1, "Укажите название бизнеса").max(120),
  legalName: z.string().trim().max(160).optional(),
  inn: z.string().trim().max(20).optional(),
  city: z.string().trim().max(80),
  districts: z.array(z.string().trim().min(1).max(80)).max(30),
  phone: z.string().trim().max(30),
  whatsapp: z.string().trim().max(30).optional(),
  telegram: z.string().trim().max(80).optional(),
  telegramChatId: z.string().trim().regex(/^(?:-?\d{5,20}|@[A-Za-z][A-Za-z0-9_]{4,31})$/, "Укажите числовой chat ID или @username канала").optional().or(z.literal("")),
  email: z.string().trim().email("Укажите корректный email").max(160).optional().or(z.literal("")),
  address: z.string().trim().max(200).optional(),
  workHours: z.string().trim().max(100).optional(),
  yearsOnMarket: z.number().int().min(0).max(100).optional(),
  guarantee: z.string().trim().max(120).optional(),
});

export const seoSchema = z.object({
  title: z.string().trim().max(180),
  description: z.string().trim().max(320),
  keywords: z.array(z.string().trim().min(1).max(80)).max(30),
  ogImage: z.string().trim().max(1000).optional(),
  metrikaId: z.string().trim().regex(/^\d*$/, "ID Метрики содержит только цифры").optional(),
});

export const designOverrideSchema = z.object({
  layout: z.enum(layouts).optional(),
  palette: z.enum(palettes).optional(),
  fontPair: z.enum(fontPairs).optional(),
  accentHue: z.number().int().min(0).max(359).optional(),
  projectsLayout: z.enum(projectsLayouts).optional(),
  heroStyle: z.enum(heroStyles).optional(),
  sectionOrder: z.array(z.enum(sectionNames)).length(sectionNames.length).refine(
    (items) => new Set(items).size === sectionNames.length,
    "Порядок должен содержать каждую секцию один раз",
  ).optional(),
});

export const faqItemSchema = z.object({
  question: z.string().trim().min(1, "Введите вопрос").max(200),
  answer: z.string().trim().min(1, "Введите ответ").max(1500),
});

export const contractSchema = z.object({
  guaranteeYears: z.number().int().min(0).max(50),
  guaranteeText: z.string().trim().max(1200),
  paymentTerms: z.string().trim().max(600),
  workTerms: z.string().trim().max(600),
});

export const statsSchema = z.object({
  objectsDone: z.number().int().min(0).max(100000),
  yearsOnMarket: z.number().int().min(0).max(100),
  teamSize: z.number().int().min(0).max(1000),
  districts: z.array(z.string().trim().min(1).max(80)).max(30),
});

const serviceSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, "Укажите название услуги").max(180),
  description: z.string().trim().max(1200),
  priceFrom: z.number().int().nonnegative().max(100000000).nullable(),
  unit: z.string().trim().max(50).nullable(),
  urgent: z.boolean(),
  sort: z.number().int().min(0),
});

const advantageSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, "Укажите преимущество").max(160),
  text: z.string().trim().max(800),
  icon: z.string().trim().min(1).max(40),
});

const reviewSchema = z.object({
  id: z.string().optional(),
  projectId: z.string().trim().max(64).nullable(),
  author: z.string().trim().min(1, "Укажите автора отзыва").max(120),
  text: z.string().trim().min(1, "Введите текст отзыва").max(1800),
  rating: z.number().int().min(1).max(5),
  date: z.string().trim().min(1).max(30),
  source: z.string().trim().max(80).nullable(),
});

const photoSchema = z.object({
  id: z.string().optional(),
  url: z.string().trim().min(1, "Укажите адрес фотографии").max(1000),
  alt: z.string().trim().min(1, "Добавьте описание фотографии").max(240),
  kind: z.enum(["hero", "work", "master"]),
  sort: z.number().int().min(0),
});

const projectPhotoSchema = z.object({
  id: z.string().optional(),
  url: z.string().trim().min(1, "Укажите адрес фотографии объекта").max(1000),
  alt: z.string().trim().min(1, "Добавьте описание фотографии объекта").max(240),
  sort: z.number().int().min(0),
});

export const projectSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, "Укажите название объекта").max(180),
  district: z.string().trim().max(80).nullable(),
  areaM2: z.number().int().nonnegative().max(1000000).nullable(),
  budgetFrom: z.number().int().nonnegative().max(100000000).nullable(),
  budgetTo: z.number().int().nonnegative().max(100000000).nullable(),
  durationDays: z.number().int().nonnegative().max(3650).nullable(),
  year: z.number().int().min(1980).max(2100).nullable(),
  description: z.string().trim().max(3000),
  coverUrl: z.string().trim().max(1000),
  beforeUrl: z.string().trim().max(1000).nullable(),
  afterUrl: z.string().trim().max(1000).nullable(),
  sort: z.number().int().min(0),
  photos: z.array(projectPhotoSchema).max(40),
});

export const stageSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, "Укажите название этапа").max(160),
  description: z.string().trim().max(1200),
  duration: z.string().trim().max(80).nullable(),
  sort: z.number().int().min(0),
});

export const trustDocSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, "Укажите название документа").max(160),
  text: z.string().trim().max(1200).nullable(),
  imageUrl: z.string().trim().max(1000).nullable(),
  sort: z.number().int().min(0),
});

export const siteInputSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug: строчные латинские буквы, цифры и дефисы").min(2).max(80),
  vertical: z.enum(verticalSlugs, verticalMessage),
  business: businessSchema,
  seo: seoSchema,
  design: designOverrideSchema,
  faq: z.array(faqItemSchema).max(30),
  contract: contractSchema,
  stats: statsSchema,
  services: z.array(serviceSchema).max(100),
  advantages: z.array(advantageSchema).max(30),
  reviews: z.array(reviewSchema).max(100),
  photos: z.array(photoSchema).max(100),
  projects: z.array(projectSchema).max(200),
  stages: z.array(stageSchema).max(30),
  trustDocs: z.array(trustDocSchema).max(30),
});

export const createSiteSchema = z.object({
  slug: siteInputSchema.shape.slug,
  vertical: z.enum(verticalSlugs, verticalMessage),
  name: z.string().trim().min(1, "Укажите название").max(120),
});

export type Business = z.infer<typeof businessSchema>;
export type Seo = z.infer<typeof seoSchema>;
export type DesignOverride = z.infer<typeof designOverrideSchema>;
export type FaqItem = z.infer<typeof faqItemSchema>;
export type Contract = z.infer<typeof contractSchema>;
export type Stats = z.infer<typeof statsSchema>;
export type ProjectInput = z.infer<typeof projectSchema>;
export type ProjectPhotoInput = z.infer<typeof projectPhotoSchema>;
export type StageInput = z.infer<typeof stageSchema>;
export type TrustDocInput = z.infer<typeof trustDocSchema>;
export type SiteInput = z.infer<typeof siteInputSchema>;
export type Vertical = (typeof verticals)[number];
export type Layout = (typeof layouts)[number];
export type ProjectsLayout = (typeof projectsLayouts)[number];
export type HeroStyle = (typeof heroStyles)[number];
export type PaletteName = (typeof palettes)[number];
export type FontPair = (typeof fontPairs)[number];
export type SectionName = (typeof sectionNames)[number];
export type ServiceInput = SiteInput["services"][number];
export type ReviewInput = SiteInput["reviews"][number];
export type AdvantageInput = SiteInput["advantages"][number];
export type PhotoInput = SiteInput["photos"][number];

export const emptyContract: Contract = { guaranteeYears: 0, guaranteeText: "", paymentTerms: "", workTerms: "" };
export const emptyStats: Stats = { objectsDone: 0, yearsOnMarket: 0, teamSize: 0, districts: [] };

export function parseJson<T>(value: string, schema: z.ZodType<T>): T {
  try {
    return schema.parse(JSON.parse(value));
  } catch {
    throw new Error("Данные сайта повреждены или имеют неверный формат");
  }
}
