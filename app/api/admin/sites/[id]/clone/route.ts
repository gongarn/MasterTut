import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { businessSchema, parseJson, type Business } from "@/lib/schema/site";
import { siteInclude } from "@/lib/site";
import { authenticated, fail, isUniqueError, unauthorized } from "../../../_utils";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!authenticated(request)) return unauthorized();

  const { id } = await params;
  const source = await db.site.findUnique({ where: { id }, include: siteInclude });
  if (!source) return fail("Сайт не найден", 404);

  let business: Business;
  try {
    business = parseJson(source.business, businessSchema);
  } catch {
    return fail("Данные сайта повреждены — клонирование невозможно", 422);
  }

  const suffix = " (копия)";
  const copyName = `${business.name.slice(0, 120 - suffix.length)}${suffix}`;

  let slug = "";
  for (let attempt = 1; attempt <= 99; attempt += 1) {
    const slugSuffix = attempt === 1 ? "-copy" : `-copy-${attempt}`;
    const base = source.slug.slice(0, 80 - slugSuffix.length).replace(/-+$/g, "");
    const candidate = `${base}${slugSuffix}`;
    const taken = await db.site.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!taken) {
      slug = candidate;
      break;
    }
  }

  if (!slug) return fail("Не удалось подобрать свободный адрес для копии. Переименуйте сайт.", 409);

  try {
    const copy = await db.site.create({
      data: {
        slug,
        vertical: source.vertical,
        status: "draft",
        business: JSON.stringify({ ...business, name: copyName }),
        seo: source.seo,
        design: source.design,
        faq: source.faq,
        contract: source.contract,
        stats: source.stats,
        projects:
          source.projects.length > 0
            ? {
                create: source.projects.map((project) => ({
                  title: project.title,
                  district: project.district,
                  areaM2: project.areaM2,
                  budgetFrom: project.budgetFrom,
                  budgetTo: project.budgetTo,
                  durationDays: project.durationDays,
                  year: project.year,
                  description: project.description,
                  coverUrl: project.coverUrl,
                  beforeUrl: project.beforeUrl,
                  afterUrl: project.afterUrl,
                  sort: project.sort,
                  photos: {
                    create: project.photos.map((photo) => ({ url: photo.url, alt: photo.alt, sort: photo.sort })),
                  },
                })),
              }
            : undefined,
        stages:
          source.stages.length > 0
            ? {
                create: source.stages.map((stage) => ({
                  title: stage.title,
                  description: stage.description,
                  duration: stage.duration,
                  sort: stage.sort,
                })),
              }
            : undefined,
        trustDocs:
          source.trustDocs.length > 0
            ? {
                create: source.trustDocs.map((doc) => ({
                  title: doc.title,
                  text: doc.text,
                  imageUrl: doc.imageUrl,
                  sort: doc.sort,
                })),
              }
            : undefined,
        services:
          source.services.length > 0
            ? {
                create: source.services.map((item) => ({
                  title: item.title,
                  description: item.description,
                  priceFrom: item.priceFrom,
                  unit: item.unit,
                  urgent: item.urgent,
                  sort: item.sort,
                })),
              }
            : undefined,
        advantages:
          source.advantages.length > 0
            ? {
                create: source.advantages.map((item) => ({
                  title: item.title,
                  text: item.text,
                  icon: item.icon,
                })),
              }
            : undefined,
        reviews:
          source.reviews.length > 0
            ? {
                create: source.reviews.map((item) => ({
                  author: item.author,
                  text: item.text,
                  rating: item.rating,
                  date: item.date,
                  source: item.source,
                })),
              }
            : undefined,
        photos:
          source.photos.length > 0
            ? {
                create: source.photos.map((item) => ({
                  url: item.url,
                  alt: item.alt,
                  kind: item.kind,
                  sort: item.sort,
                })),
              }
            : undefined,
      },
    });

    return NextResponse.json({ ok: true, site: { id: copy.id, slug: copy.slug } }, { status: 201 });
  } catch (error) {
    if (isUniqueError(error)) {
      return fail("Адрес копии уже занят. Повторите попытку.", 409);
    }
    throw error;
  }
}
