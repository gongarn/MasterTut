import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/telegram/webhook/route";
import { db } from "@/lib/db";

const secret = "test-webhook-secret";

function request(body: unknown, headers: Record<string, string> = { "x-telegram-bot-api-secret-token": secret }) {
  return new Request("http://localhost/api/telegram/webhook", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
}

function update(text: string, chatId = 123456789) {
  return {
    update_id: 1,
    message: {
      text,
      chat: { id: chatId, type: "private", first_name: "Азамат" },
    },
  };
}

describe("POST /api/telegram/webhook", () => {
  beforeEach(async () => {
    process.env.TELEGRAM_BOT_TOKEN = "123456:TEST";
    process.env.TELEGRAM_WEBHOOK_SECRET = secret;
    await db.telegramChat.deleteMany();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_WEBHOOK_SECRET;
  });

  it("rejects a request with an invalid webhook secret", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    const response = await POST(request(update("/start"), { "x-telegram-bot-api-secret-token": "wrong" }) as never);
    expect(response.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await db.telegramChat.count()).toBe(0);
  });

  it("answers the first /start with instructions and the chat ID", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    const response = await POST(request(update("/start")) as never);
    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, options] = fetchMock.mock.calls[0];
    expect(String(url)).toBe("https://api.telegram.org/bot123456:TEST/sendMessage");
    const payload = JSON.parse(String(options?.body)) as { chat_id: string; text: string };
    expect(payload.chat_id).toBe("123456789");
    expect(payload.text).toContain("Chat ID этого чата");
    expect(payload.text).toContain("123456789");
    expect(payload.text).toContain("Telegram chat ID для заявок");

    const saved = await db.telegramChat.findUnique({ where: { chatId: "123456789" } });
    expect(saved?.firstName).toBe("Азамат");
  });

  it("does not repeat the onboarding message for a known chat", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );

    expect((await POST(request(update("/start")) as never)).status).toBe(200);
    expect((await POST(request(update("/start")) as never)).status).toBe(200);
    expect(await db.telegramChat.count()).toBe(1);

    const secondPayload = JSON.parse(String(fetchMock.mock.calls[1]?.[1]?.body)) as { text: string };
    expect(secondPayload.text).toContain("уже подключён");
  });

  it("ignores unrelated messages", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    const response = await POST(request(update("Привет")) as never);
    expect(response.status).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await db.telegramChat.count()).toBe(0);
  });

  it("returns 503 when the webhook is not configured", async () => {
    delete process.env.TELEGRAM_WEBHOOK_SECRET;
    const response = await POST(request(update("/start")) as never);
    expect(response.status).toBe(503);
  });
});
