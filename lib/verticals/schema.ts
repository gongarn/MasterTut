import { z } from "zod";

const serviceSchema = z.object({
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().max(1200),
  priceFrom: z.number().int().nonnegative().max(100000000).optional(),
  unit: z.string().trim().max(50).optional(),
});

const stageSchema = z.object({
  title: z.string().trim().min(1).max(160),
  description: z.string().trim().max(1200),
  duration: z.string().trim().max(80).optional(),
});

export const verticalConfigSchema = z.object({
  slug: z.string().trim().regex(/^[a-z0-9]+(?:_[a-z0-9]+)*$/, "Slug: строчные латинские буквы, цифры и подчёркивания"),
  label: z.string().trim().min(3).max(80),
  schemaType: z.string().trim().min(3).max(60),
  priceUnit: z.string().trim().min(2).max(40),
  defaultServices: z.array(serviceSchema).min(3),
  heroTemplates: z.array(z.string().trim().min(10).max(200)).min(3),
  faqTemplate: z.array(z.object({ q: z.string().trim().min(5).max(200), a: z.string().trim().min(10).max(1500) })).min(2),
  trustBlocks: z.array(z.string().trim().min(3).max(160)).min(3),
  defaultStages: z.array(stageSchema).min(3),
});
