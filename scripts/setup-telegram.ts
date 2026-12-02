import { registerTelegramWebhook } from "../lib/telegram";

async function main(): Promise<void> {
  const ok = await registerTelegramWebhook();
  if (!ok) process.exitCode = 1;
}

void main();
