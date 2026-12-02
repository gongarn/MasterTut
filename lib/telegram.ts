const apiBase = "https://api.telegram.org";

export type TelegramDelivery = "sent" | "skipped" | "failed";

function botToken(): string | undefined {
  return process.env.TELEGRAM_BOT_TOKEN?.trim() || undefined;
}

export function telegramConfigured(): boolean {
  return Boolean(botToken());
}

export async function sendTelegramMessage(chatId: string | number, text: string): Promise<TelegramDelivery> {
  const token = botToken();
  if (!token) return "skipped";

  try {
    const response = await fetch(`${apiBase}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      console.error("[telegram] sendMessage failed", response.status);
      return "failed";
    }
    return "sent";
  } catch {
    console.error("[telegram] sendMessage network error");
    return "failed";
  }
}

export async function registerTelegramWebhook(): Promise<boolean> {
  const token = botToken();
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET?.trim();
  const appUrl = process.env.APP_URL?.replace(/\/+$/, "");

  if (!token || !secret) {
    console.error("[telegram] TELEGRAM_BOT_TOKEN and TELEGRAM_WEBHOOK_SECRET are required");
    return false;
  }
  if (!appUrl?.startsWith("https://")) {
    console.error("[telegram] APP_URL must be a public HTTPS URL");
    return false;
  }

  const webhookUrl = `${appUrl}/api/telegram/webhook`;
  try {
    const response = await fetch(`${apiBase}/bot${token}/setWebhook`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        url: webhookUrl,
        secret_token: secret,
        allowed_updates: ["message"],
      }),
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      const body = await response.text();
      console.error("[telegram] setWebhook failed", response.status, body.slice(0, 300));
      return false;
    }

    console.log(`[telegram] webhook registered at ${webhookUrl}`);
    return true;
  } catch {
    console.error("[telegram] setWebhook network error");
    return false;
  }
}
