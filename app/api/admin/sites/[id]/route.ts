import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";
import { siteInputSchema, type ProjectInput } from "@/lib/schema/site";
import { normalizeVertical } from "@/lib/verticals";
import { authenticated, fail, invalid, isUniqueError, readBody, unauthorized, type ApiIssue } from "../../_utils";

export const dynamic = "force-dynamic";

function projectValues(project: ProjectInput, index: number) {
  return {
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
    sort: index,
  };
}

function projectPhotos(project: ProjectInput) {
  return project.photos.map((photo, photoIndex) => ({ url: photo.url, alt: photo.alt, sort: photoIndex }));
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!authenticated(request)) return unauthorized();

  const { id } = await params;
  const existing = await db.site.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return fail("Сайт не найден", 404);

  const body = await readBody(request);
  if (body === null) return fail("Не удалось прочитать данные сайта");

  const rawVertical = typeof body === "object" && body !== null ? (body as { vertical?: unknown }).vertical : undefined;
  const payload = typeof rawVertical === "string" ? { ...(body as Record<string, unknown>), vertical: normalizeVertical(rawVertical) } : body;
  const parsed = siteInputSchema.safeParse(payload);
  if (!parsed.success) return invalid(parsed.error, "Проверьте заполнение полей");

  const input = parsed.data;
  const issues: ApiIssue[] = [];

  const phone = input.business.phone.trim() ? normalizePhone(input.business.phone) : "";
  if (phone === null) {
    issues.push({
      path: "business.phone",
      message: "Укажите телефон с кодом страны: +7 999 123-45-67, +44 20 7946 0958",
    });
  }

  const whatsappRaw = input.business.whatsapp?.trim() ?? "";
  const whatsapp = whatsappRaw ? normalizePhone(whatsappRaw) : null;
  if (whatsappRaw && !whatsapp) {
    issues.push({
      path: "business.whatsapp",
      message: "Укажите номер WhatsApp с кодом страны: +7 999 123-45-67, +44 20 7946 0958",
    });
  }

  if (issues.length > 0) return fail("Проверьте заполнение полей", 400, issues);

  const conflict = await db.site.findFirst({
    where: { slug: input.slug, id: { not: id } },
    select: { id: true },
  });
  if (conflict) {
    return fail("Этот slug уже занят", 409, [
      { path: "slug", message: "Слаг уже используется другим сайтом" },
    ]);
  }

  try {
    await db.$transaction(async (tx) => {
      await tx.site.update({
        where: { id },
        data: {
          slug: input.slug,
          vertical: input.vertical,
          business: JSON.stringify({
            ...input.business,
            phone: phone || "",
            whatsapp: whatsapp ?? undefined,
          }),
          seo: JSON.stringify(input.seo),
          design: JSON.stringify(input.design),
          faq: JSON.stringify(input.faq),
          contract: JSON.stringify(input.contract),
          stats: JSON.stringify(input.stats),
        },
      });

      await tx.review.deleteMany({ where: { siteId: id } });
      await tx.service.deleteMany({ where: { siteId: id } });
      await tx.advantage.deleteMany({ where: { siteId: id } });
      await tx.photo.deleteMany({ where: { siteId: id } });
      await tx.stage.deleteMany({ where: { siteId: id } });
      await tx.trustDoc.deleteMany({ where: { siteId: id } });

      const keptProjectIds = input.projects.flatMap((project) => (project.id ? [project.id] : []));
      const ownedProjects = keptProjectIds.length > 0
        ? await tx.project.findMany({ where: { siteId: id, id: { in: keptProjectIds } }, select: { id: true } })
        : [];
      const ownedIds = ownedProjects.map((project) => project.id);
      await tx.project.deleteMany({ where: { siteId: id, id: { notIn: ownedIds } } });

      const savedProjectIds = new Set<string>();
      for (const [index, project] of input.projects.entries()) {
        const values = projectValues(project, index);
        if (project.id && ownedIds.includes(project.id)) {
          const updated = await tx.project.update({
            where: { id: project.id },
            data: { ...values, photos: { deleteMany: {}, create: projectPhotos(project) } },
            select: { id: true },
          });
          savedProjectIds.add(updated.id);
        } else {
          const created = await tx.project.create({
            data: { ...values, siteId: id, photos: { create: projectPhotos(project) } },
            select: { id: true },
          });
          savedProjectIds.add(created.id);
        }
      }

      if (input.services.length > 0) {
        await tx.service.createMany({
          data: input.services.map((item, index) => ({
            siteId: id,
            title: item.title,
            description: item.description,
            priceFrom: item.priceFrom,
            unit: item.unit,
            urgent: item.urgent,
            sort: index,
          })),
        });
      }

      if (input.advantages.length > 0) {
        await tx.advantage.createMany({
          data: input.advantages.map((item) => ({
            siteId: id,
            title: item.title,
            text: item.text,
            icon: item.icon,
          })),
        });
      }

      if (input.stages.length > 0) {
        await tx.stage.createMany({
          data: input.stages.map((item, index) => ({
            siteId: id,
            title: item.title,
            description: item.description,
            duration: item.duration,
            sort: index,
          })),
        });
      }

      if (input.trustDocs.length > 0) {
        await tx.trustDoc.createMany({
          data: input.trustDocs.map((item, index) => ({
            siteId: id,
            title: item.title,
            text: item.text,
            imageUrl: item.imageUrl,
            sort: index,
          })),
        });
      }

      if (input.reviews.length > 0) {
        await tx.review.createMany({
          data: input.reviews.map((item) => ({
            siteId: id,
            projectId: item.projectId && savedProjectIds.has(item.projectId) ? item.projectId : null,
            author: item.author,
            text: item.text,
            rating: item.rating,
            date: item.date,
            source: item.source,
          })),
        });
      }

      if (input.photos.length > 0) {
        await tx.photo.createMany({
          data: input.photos.map((item, index) => ({
            siteId: id,
            url: item.url,
            alt: item.alt,
            kind: item.kind,
            sort: index,
          })),
        });
      }
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (isUniqueError(error)) {
      return fail("Этот slug уже занят", 409, [
        { path: "slug", message: "Слаг уже используется другим сайтом" },
      ]);
    }
    throw error;
  }
}
