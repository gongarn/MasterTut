import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/leads/route";
import { db } from "@/lib/db";
import { resetLeadRateLimit } from "@/lib/leads";

function request(body: Record<string, unknown>) {
  return new Request("http://localhost/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-forwarded-for": "203.0.113.10" },
    body: JSON.stringify(body),
  });
}

const lead = { slug: "lead-test", name: "Азамат", phone: "8 900 000-00-00", message: "Течёт кран", source: "form" };

describe("POST /api/leads", () => {
  beforeEach(async () => {
    resetLeadRateLimit();
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_CHAT_ID;
    await db.lead.deleteMany();
    await db.site.deleteMany();
    await db.site.create({ data: {
      slug: "lead-test", status: "published", vertical: "plumber",
      business: JSON.stringify({ name: "Мастер", city: "Москва", districts: [], phone: "+79001111111" }),
      seo: JSON.stringify({ title: "Мастер", description: "Ремонт", keywords: [] }), design: "{}", faq: "[]",
    } });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_CHAT_ID;
  });

  it("accepts an international phone and stores it as E.164", async () => {
    const response = await POST(request({ ...lead, phone: "+44 20 7946 0958" }) as never);
    expect(response.status).toBe(201);
    const saved = await db.lead.findFirst();
    expect(saved?.phone).toBe("+442079460958");
  });

  it("returns 201 and stores canonical phone", async () => {
    const response = await POST(request(lead) as never);
    expect(response.status).toBe(201);
    const saved = await db.lead.findFirst();
    expect(saved?.phone).toBe("+79000000000");
    expect(saved?.name).toBe("Азамат");
  });

  it("returns 400 for an invalid phone", async () => {
    const response = await POST(request({ ...lead, phone: "12345" }) as never);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: "Укажите корректный телефон" });
    expect(await db.lead.count()).toBe(0);
  });

  it("returns 202 for honeypot without writing", async () => {
    const response = await POST(request({ ...lead, company: "spam" }) as never);
    expect(response.status).toBe(202);
    expect(await db.lead.count()).toBe(0);
  });

  it("returns 429 for the sixth request in one minute", async () => {
    for (let index = 0; index < 5; index++) expect((await POST(request({ ...lead, name: `Клиент ${index}` }) as never)).status).toBe(201);
    expect((await POST(request(lead) as never)).status).toBe(429);
    expect(await db.lead.count()).toBe(5);
  });

  it("sends a lead to the Telegram chat configured for its site", async () => {
    const site = await db.site.findUniqueOrThrow({ where: { slug: lead.slug } });
    const business = JSON.parse(site.business) as Record<string, unknown>;
    await db.site.update({
      where: { id: site.id },
      data: { business: JSON.stringify({ ...business, telegramChatId: "-1001234567890" }) },
    });
    process.env.TELEGRAM_BOT_TOKEN = "123456:TEST";
    process.env.TELEGRAM_CHAT_ID = "111111111";
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    const response = await POST(request(lead) as never);
    expect(response.status).toBe(201);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, options] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("https://api.telegram.org/bot123456:TEST/sendMessage");
    const payload = JSON.parse(String(options?.body)) as { chat_id: string; text: string };
    expect(payload.chat_id).toBe("-1001234567890");
    expect(payload.text).toContain("Мастер");
    expect(payload.text).toContain("+7 900 000-00-00");
    expect(payload.text).toContain("Течёт кран");
  });

  it("keeps the lead when Telegram is unavailable and masks it in logs", async () => {
    process.env.TELEGRAM_BOT_TOKEN = "123456:TEST";
    process.env.TELEGRAM_CHAT_ID = "111111111";
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network down"));
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);

    const response = await POST(request(lead) as never);
    expect(response.status).toBe(201);
    expect(await db.lead.count()).toBe(1);
    expect(String(log.mock.calls[0]?.[1])).not.toContain("+79000000000");
  });
});
