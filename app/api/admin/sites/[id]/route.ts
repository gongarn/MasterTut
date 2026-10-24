import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { normalizePhone } from "@/lib/phone";
import { siteInputSchema } from "@/lib/schema/site";
import { authenticated, fail, invalid, isUniqueError, readBody, unauthorized, type ApiIssue } from "../../_utils";

export const dynamic = "force-dynamic";

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!authenticated(request)) return unauthorized();

  const { id } = await params;
  const existing = await db.site.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return fail("Сайт не найден", 404);

  const body = await readBody(request);
  if (body === null) return fail("Не удалось прочитать данные сайта");

  const parsed = siteInputSchema.safeParse(body);
  if (!parsed.success) return invalid(parsed.error, "Проверьте заполнение полей");

  const input = parsed.data;
  const issues: ApiIssue[] = [];

  const phone = input.business.phone.trim() ? normalizePhone(input.business.phone) : "";
  if (phone === null) {
    issues.push({
      path: "business.phone",
      message: "Телефон должен быть в формате +7 999 123-45-67",
    });
  }

  const whatsappRaw = input.business.whatsapp?.trim() ?? "";
  const whatsapp = whatsappRaw ? normalizePhone(whatsappRaw) : null;
  if (whatsappRaw && !whatsapp) {
    issues.push({
      path: "business.whatsapp",
      message: "WhatsApp должен быть в формате +7 999 123-45-67",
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
        },
      });

      await tx.service.deleteMany({ where: { siteId: id } });
      await tx.advantage.deleteMany({ where: { siteId: id } });
      await tx.review.deleteMany({ where: { siteId: id } });
      await tx.photo.deleteMany({ where: { siteId: id } });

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

      if (input.reviews.length > 0) {
        await tx.review.createMany({
          data: input.reviews.map((item) => ({
            siteId: id,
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
