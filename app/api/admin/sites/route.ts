import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSiteSchema, emptyContract, emptyStats } from "@/lib/schema/site";
import { getVertical, normalizeVertical } from "@/lib/verticals";
import { verticalConfigSchema } from "@/lib/verticals/schema";
import { authenticated, fail, invalid, isUniqueError, readBody, unauthorized } from "../_utils";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!authenticated(request)) return unauthorized();

  const body = await readBody(request);
  if (body === null) return fail("Не удалось прочитать данные запроса");

  // Кешированная админка могла остаться с вертикалью T-001 (plumber/electrician/moving).
  const rawVertical = typeof body === "object" && body !== null ? (body as { vertical?: unknown }).vertical : undefined;
  const payload = typeof rawVertical === "string" ? { ...(body as Record<string, unknown>), vertical: normalizeVertical(rawVertical) } : body;
  const parsed = createSiteSchema.safeParse(payload);
  if (!parsed.success) return invalid(parsed.error, "Проверьте название, slug и направление");

  const { name, slug, vertical } = parsed.data;
  const config = verticalConfigSchema.parse(getVertical(vertical));

  try {
    const site = await db.site.create({
      data: {
        slug,
        vertical,
        status: "draft",
        business: JSON.stringify({ name, city: "", districts: [], phone: "" }),
        seo: JSON.stringify({ title: name.slice(0, 180), description: "", keywords: [] }),
        design: JSON.stringify({}),
        faq: JSON.stringify(config.faqTemplate.map((item) => ({ question: item.q, answer: item.a }))),
        contract: JSON.stringify(emptyContract),
        stats: JSON.stringify(emptyStats),
        services: {
          create: config.defaultServices.map((service, index) => ({
            title: service.title,
            description: service.description,
            priceFrom: service.priceFrom ?? null,
            unit: service.unit ?? null,
            sort: index,
          })),
        },
        stages: {
          create: config.defaultStages.map((stage, index) => ({
            title: stage.title,
            description: stage.description,
            duration: stage.duration ?? null,
            sort: index,
          })),
        },
        advantages: {
          create: config.trustBlocks.map((block) => ({ title: block, text: "", icon: "check" })),
        },
      },
    });

    return NextResponse.json({ ok: true, site: { id: site.id, slug: site.slug } }, { status: 201 });
  } catch (error) {
    if (isUniqueError(error)) {
      return fail("Этот slug уже занят", 409, [
        { path: "slug", message: "Слаг уже используется другим сайтом" },
      ]);
    }
    throw error;
  }
}
