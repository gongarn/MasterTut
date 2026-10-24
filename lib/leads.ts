import { z } from "zod";
import { formatPhone, maskPhone, normalizePhone } from "@/lib/phone";

export const leadSources = ["form", "call", "whatsapp", "telegram"] as const;

export const LEAD_PHONE_ERROR = "Укажите корректный телефон";

const PHONE_ERROR = LEAD_PHONE_ERROR;

export const leadSchema = z.object({
  slug: z
    .string({ required_error: "Не указан сайт", invalid_type_error: "Не указан сайт" })
    .trim()
    .min(1, "Не указан сайт")
    .max(120),
  name: z
    .string({ required_error: "Укажите имя", invalid_type_error: "Укажите имя" })
    .trim()
    .min(2, "Укажите имя (минимум 2 символа)")
    .max(120, "Имя слишком длинное"),
  phone: z
    .string({ required_error: PHONE_ERROR, invalid_type_error: PHONE_ERROR })
    .trim()
    .min(1, PHONE_ERROR)
    .max(40, PHONE_ERROR)
    .refine((value) => normalizePhone(value) !== null, PHONE_ERROR),
  message: z
    .string({ invalid_type_error: "Некорректное сообщение" })
    .trim()
    .max(1000, "Сообщение не должно превышать 1000 символов")
    .optional()
    .default(""),
  serviceId: z
    .string()
    .trim()
    .max(40)
    .nullish()
    .transform((value) => value || undefined),
  source: z
    .enum(leadSources, { errorMap: () => ({ message: "Некорректный источник заявки" }) })
    .optional()
    .default("form"),
  company: z.string().max(200).nullish(),
});

export type LeadInput = z.infer<typeof leadSchema>;

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 5;

const rateLimitBuckets = new Map<string, number[]>();

/** Records a request for the IP and returns false once its minute budget is spent. */
export function consumeLeadRateLimit(key: string, now = Date.now()): boolean {
  const cutoff = now - RATE_LIMIT_WINDOW_MS;
  const hits = (rateLimitBuckets.get(key) ?? []).filter((time) => time > cutoff);
  if (hits.length >= RATE_LIMIT_MAX) {
    rateLimitBuckets.set(key, hits);
    return false;
  }
  hits.push(now);
  rateLimitBuckets.set(key, hits);
  if (rateLimitBuckets.size > 5000) {
    for (const [bucketKey, times] of rateLimitBuckets) {
      if (!times.some((time) => time > cutoff)) rateLimitBuckets.delete(bucketKey);
    }
  }
  return true;
}

export function resetLeadRateLimit(): void {
  rateLimitBuckets.clear();
}

/** Short alias kept for test setup convenience. */
export const resetRateLimit = resetLeadRateLimit;

export function clientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 100);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp.slice(0, 100);
  return "unknown";
}

export function buildLeadMessage(message: string, serviceTitle?: string | null): string {
  return [message, serviceTitle ? `Услуга: ${serviceTitle}` : ""].filter(Boolean).join("\n\n");
}

export interface LeadNotification {
  slug: string;
  siteName?: string;
  telegramChatId?: string;
  name: string;
  phone: string;
  message: string;
  source: string;
}

export function telegramConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim());
}

const sourceLabels: Record<string, string> = {
  form: "форма на сайте",
  call: "кнопка «Позвонить»",
  whatsapp: "WhatsApp",
  telegram: "Telegram",
};

/**
 * Sends the lead to the site's Telegram chat, falling back to the global chat.
 * Any failure is swallowed and logged without the raw phone number so lead
 * saving never fails.
 */
export async function notifyLead(lead: LeadNotification): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = lead.telegramChatId?.trim() || process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return false;

  try {
    const lines = [
      `Новая заявка с сайта «${lead.siteName || lead.slug}»`,
      "",
      `Имя: ${lead.name}`,
      `Телефон: ${formatPhone(lead.phone)}`,
      `Источник: ${sourceLabels[lead.source] ?? lead.source}`,
    ];
    if (lead.message) lines.push("", lead.message);

    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join("\n"),
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error("[leads] Telegram notification failed", maskPhone(lead.phone), response.status);
      return false;
    }
    return true;
  } catch {
    console.error("[leads] Telegram notification failed", maskPhone(lead.phone));
    return false;
  }
}
