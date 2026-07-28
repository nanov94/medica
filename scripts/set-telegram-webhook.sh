#!/usr/bin/env bash
# Register Telegram webhook after bot Worker deploy.
# Usage: TELEGRAM_BOT_TOKEN=xxx ./scripts/set-telegram-webhook.sh https://health-bot-bot.ACCOUNT.workers.dev
set -euo pipefail

WORKER_URL="${1:?Usage: $0 <bot-worker-url>}"
TOKEN="${TELEGRAM_BOT_TOKEN:?Set TELEGRAM_BOT_TOKEN}"

curl -fsS "https://api.telegram.org/bot${TOKEN}/setWebhook" \
  -d "url=${WORKER_URL}" \
  -d "drop_pending_updates=false" | jq .

echo "Webhook: ${WORKER_URL}"
