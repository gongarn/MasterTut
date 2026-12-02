import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { siteInclude, toSiteView, type SiteView } from "@/lib/site";
import { validatePublication } from "@/lib/validate";
import { authenticated, fail, isUniqueError, unauthorized, type ApiIssue } from "../../../_utils";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!authenticated(request)) return unauthorized();

  const { id } = await params;
  const record = await db.site.findUnique({ where: { id }, include: siteInclude });
  if (!record) return fail("Сайт не найден", 404);

  let view: SiteView;
  try {
    view = toSiteView(record);
  } catch {
    return fail("Данные сайта повреждены — откройте редактор и сохраните сайт заново", 422);
  }

  const { blockers, warnings } = validatePublication(view);
  const issues: ApiIssue[] = [...blockers];

  const conflict = await db.site.findFirst({
    where: { slug: record.slug, id: { not: id } },
    select: { id: true },
  });
  if (conflict) {
    issues.push({
      path: "slug",
      message: "Этот slug уже занят другим сайтом. Измените адрес перед публикацией.",
    });
  }

  if (issues.length > 0) return fail("Сайт не готов к публикации", 422, issues);

  try {
    await db.site.update({ where: { id }, data: { status: "published" } });
  } catch (error) {
    if (isUniqueError(error)) {
      return fail("Не удалось опубликовать сайт: адрес уже занят", 409, [
        { path: "slug", message: "Слаг уже используется другим сайтом" },
      ]);
    }
    throw error;
  }

  return NextResponse.json({ ok: true, status: "published", warnings });
}
