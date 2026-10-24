import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { authenticated, fail, unauthorized } from "../../../_utils";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!authenticated(request)) return unauthorized();

  const { id } = await params;
  const existing = await db.site.findUnique({ where: { id }, select: { id: true } });
  if (!existing) return fail("Сайт не найден", 404);

  await db.site.update({ where: { id }, data: { status: "draft" } });
  return NextResponse.json({ ok: true, status: "draft" });
}
