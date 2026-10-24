import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { buildLeadMessage, clientIp, consumeLeadRateLimit, LEAD_PHONE_ERROR, leadSchema, notifyLead } from "@/lib/leads";
import { normalizePhone } from "@/lib/phone";
import { businessSchema, parseJson } from "@/lib/schema/site";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Некорректный запрос" }, { status: 400 });
  }

  if (payload && typeof payload === "object" && "company" in payload) {
    const company = payload.company;
    const honeypotFilled = typeof company === "string" ? company.trim() !== "" : company != null;
    if (honeypotFilled) {
      return NextResponse.json({ ok: true }, { status: 202 });
    }
  }

  const ip = clientIp(request);
  if (!consumeLeadRateLimit(ip)) {
    return NextResponse.json(
      { error: "Слишком много заявок. Попробуйте через минуту." },
      { status: 429, headers: { "Retry-After": "60" } },
    );
  }

  const parsed = leadSchema.safeParse(payload);
  if (!parsed.success) {
    const phoneInvalid = parsed.error.issues.some((issue) => issue.path[0] === "phone");
    return NextResponse.json(
      { error: phoneInvalid ? LEAD_PHONE_ERROR : parsed.error.issues[0]?.message ?? "Проверьте данные" },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const phone = normalizePhone(data.phone);
  if (!phone) {
    return NextResponse.json({ error: LEAD_PHONE_ERROR }, { status: 400 });
  }

  const site = await db.site.findUnique({
    where: { slug: data.slug },
    select: { id: true, slug: true, status: true, business: true },
  });
  if (!site || site.status !== "published") {
    return NextResponse.json({ error: "Сайт не найден" }, { status: 404 });
  }

  let serviceTitle: string | undefined;
  if (data.serviceId) {
    const service = await db.service.findFirst({
      where: { id: data.serviceId, siteId: site.id },
      select: { title: true },
    });
    if (!service) {
      return NextResponse.json({ error: "Услуга не найдена" }, { status: 400 });
    }
    serviceTitle = service.title;
  }

  const message = buildLeadMessage(data.message, serviceTitle);
  let siteName = site.slug;
  let telegramChatId: string | undefined;
  try {
    const business = parseJson(site.business, businessSchema);
    siteName = business.name;
    telegramChatId = business.telegramChatId || undefined;
  } catch {
    // A malformed optional profile must not block the lead itself.
  }

  await db.lead.create({
    data: {
      siteId: site.id,
      name: data.name,
      phone,
      message,
      source: data.source,
      ip: ip === "unknown" ? null : ip,
    },
  });

  await notifyLead({ slug: site.slug, siteName, telegramChatId, name: data.name, phone, message, source: data.source });

  return NextResponse.json({ ok: true }, { status: 201 });
}
