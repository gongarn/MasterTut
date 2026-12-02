import { Prisma } from "@prisma/client";
import {
  businessSchema,
  contractSchema,
  designOverrideSchema,
  emptyContract,
  emptyStats,
  faqItemSchema,
  parseJson,
  seoSchema,
  statsSchema,
  verticalSlugs,
  type SiteInput,
} from "@/lib/schema/site";
import { getVertical, verticalLabels, verticalServices } from "@/lib/verticals";
import { z } from "zod";

export const siteInclude = {
  services: { orderBy: [{ sort: "asc" }, { id: "asc" }] },
  advantages: { orderBy: { id: "asc" } },
  reviews: { orderBy: { id: "asc" } },
  photos: { orderBy: [{ sort: "asc" }, { id: "asc" }] },
  projects: {
    orderBy: [{ sort: "asc" }, { id: "asc" }],
    include: { photos: { orderBy: [{ sort: "asc" }, { id: "asc" }] } },
  },
  stages: { orderBy: [{ sort: "asc" }, { id: "asc" }] },
  trustDocs: { orderBy: [{ sort: "asc" }, { id: "asc" }] },
} satisfies Prisma.SiteInclude;

export type SiteRecord = Prisma.SiteGetPayload<{ include: typeof siteInclude }>;
export type SiteView = SiteInput & { id: string; status: string; createdAt?: Date };

function parseDefault<T>(value: string, schema: z.ZodType<T>, fallback: T): T {
  try {
    return parseJson(value, schema);
  } catch {
    return fallback;
  }
}

export function toSiteView(site: SiteRecord): SiteView {
  return {
    id: site.id,
    status: site.status,
    slug: site.slug,
    vertical: z.enum(verticalSlugs).parse(site.vertical),
    business: parseJson(site.business, businessSchema),
    seo: parseJson(site.seo, seoSchema),
    design: parseJson(site.design, designOverrideSchema),
    faq: parseJson(site.faq, z.array(faqItemSchema)),
    contract: parseDefault(site.contract, contractSchema, emptyContract),
    stats: parseDefault(site.stats, statsSchema, emptyStats),
    services: site.services,
    advantages: site.advantages,
    reviews: site.reviews.map((review) => ({ ...review, projectId: review.projectId ?? null })),
    photos: site.photos.map((photo) => ({ ...photo, kind: z.enum(["hero", "work", "master"]).parse(photo.kind) })),
    projects: site.projects,
    stages: site.stages,
    trustDocs: site.trustDocs,
  };
}

export { verticalLabels, verticalServices, getVertical };

export function templateText(text: string, site: Pick<SiteView, "business" | "services" | "vertical">): string {
  return text
    .replaceAll("{city}", site.business.city)
    .replaceAll("{service}", site.services[0]?.title.toLocaleLowerCase("ru") ?? verticalServices[site.vertical]);
}
