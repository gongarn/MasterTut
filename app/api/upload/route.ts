import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { z } from "zod";
import { db } from "@/lib/db";
import { requestIsAuthenticated } from "@/lib/auth";
import { fail, unauthorized } from "@/app/api/admin/_utils";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const maxSize = 5 * 1024 * 1024;
const allowedTypes: Record<string, true> = {
  "image/jpeg": true,
  "image/png": true,
  "image/webp": true,
};
const allowedFormats: Record<string, true> = {
  jpeg: true,
  png: true,
  webp: true,
};

const uploadSchema = z.object({
  siteId: z
    .string()
    .trim()
    .min(1)
    .max(64)
    .regex(/^[A-Za-z0-9_-]+$/, "Некорректный идентификатор сайта"),
});

export async function POST(request: NextRequest) {
  if (!requestIsAuthenticated(request)) return unauthorized();

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return fail("Не удалось прочитать файл. Попробуйте ещё раз.");
  }

  const rawSiteId = formData.get("siteId");
  const parsed = uploadSchema.safeParse({
    siteId: typeof rawSiteId === "string" ? rawSiteId : "",
  });
  if (!parsed.success) {
    return fail("Не указан сайт для загрузки", 400, [
      { path: "siteId", message: parsed.error.issues[0]?.message ?? "Некорректный идентификатор сайта" },
    ]);
  }

  const file = formData.get("file");
  if (!file || typeof file === "string") return fail("Выберите файл изображения");
  if (file.size === 0) return fail("Файл пустой — выберите другое изображение");
  if (file.size > maxSize) return fail("Файл больше 5 МБ. Сожмите изображение и повторите.", 413);

  const type = file.type.toLowerCase();
  if (type && !allowedTypes[type]) {
    return fail("Поддерживаются только JPG, PNG и WebP", 415);
  }

  const site = await db.site.findUnique({ where: { id: parsed.data.siteId }, select: { id: true } });
  if (!site) return fail("Сайт не найден", 404);

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const image = sharp(buffer, { failOn: "none" });
    const metadata = await image.metadata();
    if (!metadata.format || !allowedFormats[metadata.format]) {
      return fail("Поддерживаются только JPG, PNG и WebP", 415);
    }

    const directory = path.join(process.cwd(), "public", "uploads", site.id);
    await mkdir(directory, { recursive: true });
    const filename = `${randomUUID()}.webp`;

    await image
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(path.join(directory, filename));

    return NextResponse.json({
      ok: true,
      url: `/uploads/${site.id}/${filename}`,
    });
  } catch {
    return fail("Не удалось обработать изображение. Попробуйте другой файл.");
  }
}
