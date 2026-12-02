import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { sendTelegramMessage } from "@/lib/telegram";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const updateSchema = z.object({
  message: z.object({
    text: z.string().max(4096).optional(),
    chat: z.object({
      id: z.number().int(),
      type: z.string().max(40),
      title: z.string().max(240).optional(),
      username: z.string().max(100).optional(),
      first_name: z.string().max(240).optional(),
    }),
  }).optional(),
}).passthrough();

function hasValidSecret(request: Request): boolean {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  const actual = request.headers.get("x-telegram-bot-api-secret-token");
  if (!expected || !actual) return false;
  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(actual);
  return expectedBuffer.length === actualBuffer.length && timingSafeEqual(expectedBuffer, actualBuffer);
}

function startText(chatId: string): string {
  return [
    "Добро пожаловать в MasterTut.",
    "",
    "Chat ID этого чата:",
    chatId,
    "",
    "Как получать заявки с сайта:",
    "1. Откройте админку MasterTut.",
    "2. Выберите нужный сайт и вкладку «Бизнес».",
    "3. Вставьте этот ID в поле «Telegram chat ID для заявок».",
    "4. Сохраните изменения.",
    "",
    "Если настраиваете группу, добавьте бота в группу и отправьте /start там.",
  ].join("\n");
}

export async function POST(request: Request) {
  const configuredSecret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  if (!configuredSecret) {
    return NextResponse.json({ error: "Telegram webhook не настроен" }, { status: 503 });
  }
  if (!hasValidSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: true });
  }

  const parsed = updateSchema.safeParse(payload);
  if (!parsed.success || !parsed.data.message?.text) return NextResponse.json({ ok: true });

  const { chat, text } = parsed.data.message;
  if (!/^\/start(?:@[A-Za-z0-9_]+)?(?:\s|$)/i.test(text.trim())) return NextResponse.json({ ok: true });

  const chatId = String(chat.id);
  const existing = await db.telegramChat.findUnique({ where: { chatId } });
  const responseText = existing
    ? `Этот чат уже подключён.\n\nChat ID: ${chatId}\n\nЧтобы изменить получателя, укажите его в настройках сайта.`
    : startText(chatId);

  const delivery = await sendTelegramMessage(chatId, responseText);
  if (delivery === "sent") {
    await db.telegramChat.upsert({
      where: { chatId },
      create: {
        chatId,
        chatType: chat.type,
        title: chat.title,
        username: chat.username,
        firstName: chat.first_name,
      },
      update: {
        chatType: chat.type,
        title: chat.title,
        username: chat.username,
        firstName: chat.first_name,
      },
    });
  }

  return NextResponse.json({ ok: true });
}
