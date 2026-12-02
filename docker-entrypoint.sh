#!/bin/sh
set -eu
pnpm exec prisma migrate deploy

if [ -n "${TELEGRAM_BOT_TOKEN:-}" ] && [ -n "${TELEGRAM_WEBHOOK_SECRET:-}" ]; then
  pnpm telegram:setup || echo "[entrypoint] Telegram webhook setup failed; continuing startup" >&2
fi

exec "$@"
