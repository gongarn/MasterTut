import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { createSiteSchema } from "@/lib/schema/site";
import { authenticated, fail, invalid, isUniqueError, readBody, unauthorized } from "../_utils";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!authenticated(request)) return unauthorized();

  const body = await readBody(request);
  if (body === null) return fail("Не удалось прочитать данные запроса");

  const parsed = createSiteSchema.safeParse(body);
  if (!parsed.success) return invalid(parsed.error, "Проверьте название, slug и направление");

  const { name, slug, vertical } = parsed.data;

  try {
    const site = await db.site.create({
      data: {
        slug,
        vertical,
        status: "draft",
        business: JSON.stringify({ name, city: "", districts: [], phone: "" }),
        seo: JSON.stringify({ title: name.slice(0, 180), description: "", keywords: [] }),
        design: JSON.stringify({}),
        faq: JSON.stringify([]),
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
