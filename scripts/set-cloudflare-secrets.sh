#!/usr/bin/env bash
# Upload Cloudflare Worker secrets for current Medica services.
# Usage:
#   ./scripts/set-cloudflare-secrets.sh backend-api
#   ./scripts/set-cloudflare-secrets.sh docs-service apps/docs-service/.dev.vars
#   ./scripts/set-cloudflare-secrets.sh telegram-bot
set -euo pipefail

SERVICE="${1:?Usage: $0 <backend-api|docs-service|telegram-bot> [path-to-.dev.vars]}"

case "$SERVICE" in
  backend-api)
    APP_DIR="apps/backend-api"
    KEYS=(SUPABASE_URL SUPABASE_SERVICE_ROLE_KEY)
    ;;
  docs-service)
    APP_DIR="apps/docs-service"
    KEYS=(SUPABASE_URL SUPABASE_SERVICE_ROLE_KEY)
    ;;
  telegram-bot)
    APP_DIR="apps/telegram-bot"
    KEYS=(TELEGRAM_BOT_TOKEN BACKEND_API_BASE_URL)
    ;;
  *)
    echo "SERVICE must be backend-api, docs-service, or telegram-bot"
    exit 1
    ;;
esac

VARS_FILE="${2:-${APP_DIR}/.dev.vars}"
CONFIG_PATH="${APP_DIR}/wrangler.toml"

if [[ ! -f "$CONFIG_PATH" ]]; then
  echo "Wrangler config not found: $CONFIG_PATH"
  exit 1
fi

if [[ ! -f "$VARS_FILE" ]]; then
  echo "Vars file not found: $VARS_FILE"
  exit 1
fi

echo "Uploading secrets for ${SERVICE} from ${VARS_FILE}..."

for key in "${KEYS[@]}"; do
  value="$(grep -E "^${key}=" "$VARS_FILE" | head -1 | sed "s/^${key}=//")"
  if [[ -z "$value" ]]; then
    echo "Missing value for ${key} in ${VARS_FILE}"
    exit 1
  fi

  printf '%s' "$value" | npx wrangler secret put "$key" --config "$CONFIG_PATH"
done

echo "Done."
