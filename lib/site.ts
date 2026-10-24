import { Prisma } from "@prisma/client";
import { businessSchema, designOverrideSchema, faqItemSchema, parseJson, seoSchema, type SiteInput } from "@/lib/schema/site";
import { z } from "zod";

export const siteInclude = {
  services: { orderBy: [{ sort: "asc" }, { id: "asc" }] },
  advantages: { orderBy: { id: "asc" } },
  reviews: { orderBy: { id: "asc" } },
  photos: { orderBy: [{ sort: "asc" }, { id: "asc" }] },
} satisfies Prisma.SiteInclude;

export type SiteRecord = Prisma.SiteGetPayload<{ include: typeof siteInclude }>;
export type SiteView = SiteInput & { id: string; status: string; createdAt?: Date };

export function toSiteView(site: SiteRecord): SiteView {
  return {
    id: site.id,
    status: site.status,
    slug: site.slug,
    vertical: z.enum(["plumber", "electrician", "renovation", "ceiling", "moving"]).parse(site.vertical),
    business: parseJson(site.business, businessSchema),
    seo: parseJson(site.seo, seoSchema),
    design: parseJson(site.design, designOverrideSchema),
    faq: parseJson(site.faq, z.array(faqItemSchema)),
    services: site.services,
    advantages: site.advantages,
    reviews: site.reviews,
    photos: site.photos.map((photo) => ({ ...photo, kind: z.enum(["hero", "work", "master"]).parse(photo.kind) })),
  };
}

export const verticalLabels = {
  plumber: "Сантехник",
  electrician: "Электрик",
  renovation: "Ремонт квартир",
  ceiling: "Натяжные потолки",
  moving: "Грузоперевозки",
} as const;

export const verticalServices = {
  plumber: "сантехник",
  electrician: "электрик",
  renovation: "ремонт квартир",
  ceiling: "натяжные потолки",
  moving: "грузоперевозки",
} as const;

export function templateText(text: string, site: Pick<SiteView, "business" | "services" | "vertical">): string {
  return text.replaceAll("{city}", site.business.city).replaceAll("{service}", site.services[0]?.title.toLocaleLowerCase("ru") ?? verticalServices[site.vertical]);
}
