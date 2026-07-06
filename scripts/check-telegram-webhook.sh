#!/usr/bin/env bash
# Show current Telegram webhook URL and last error.
# Usage: TELEGRAM_BOT_TOKEN=xxx ./scripts/check-telegram-webhook.sh
set -euo pipefail

TOKEN="${TELEGRAM_BOT_TOKEN:?Set TELEGRAM_BOT_TOKEN}"
curl -fsS "https://api.telegram.org/bot${TOKEN}/getWebhookInfo" | python3 -m json.tool 2>/dev/null || \
  curl -fsS "https://api.telegram.org/bot${TOKEN}/getWebhookInfo"
