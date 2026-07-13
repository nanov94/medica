#!/usr/bin/env bash
# One-time: set Edge Function secrets on the linked Supabase project.
# Requires: supabase login + supabase link
#
# Usage:
#   ./scripts/set-supabase-secrets.sh
#   ./scripts/set-supabase-secrets.sh apps/api/.dev.vars
#   WEBHOOK_SECRET=my-secret ./scripts/set-supabase-secrets.sh
set -euo pipefail

VARS_FILE="${1:-apps/api/.dev.vars}"

load_from_vars_file() {
  local key="$1"
  if [[ -n "${!key:-}" ]] || [[ ! -f "$VARS_FILE" ]]; then
    return
  fi
  local line
  line=$(grep -E "^${key}=" "$VARS_FILE" | head -1 || true)
  if [[ -n "$line" ]]; then
    export "$key=${line#${key}=}"
  fi
}

load_from_vars_file TELEGRAM_BOT_TOKEN
load_from_vars_file OPENAI_API_KEY
load_from_vars_file SUPABASE_STORAGE_BUCKET
load_from_vars_file WEBHOOK_SECRET

: "${TELEGRAM_BOT_TOKEN:?Set TELEGRAM_BOT_TOKEN in ${VARS_FILE} or export it}"
: "${OPENAI_API_KEY:?Set OPENAI_API_KEY in ${VARS_FILE} or export it}"

if [[ -z "${WEBHOOK_SECRET:-}" ]]; then
  WEBHOOK_SECRET=$(openssl rand -hex 32)
  echo ""
  echo "Generated WEBHOOK_SECRET — save it and use the same value in scripts/setup-prod-db-webhook.sql:"
  echo "  WEBHOOK_SECRET=${WEBHOOK_SECRET}"
  echo ""
fi

export STORAGE_BUCKET="${STORAGE_BUCKET:-${SUPABASE_STORAGE_BUCKET:-medical-documents}}"

# Note: names starting with SUPABASE_ are rejected by `supabase secrets set`
supabase secrets set \
  TELEGRAM_BOT_TOKEN="$TELEGRAM_BOT_TOKEN" \
  OPENAI_API_KEY="$OPENAI_API_KEY" \
  WEBHOOK_SECRET="$WEBHOOK_SECRET" \
  STORAGE_BUCKET="$STORAGE_BUCKET"

echo "Edge Function secrets updated."
