# Deferred Work Ledger

## Deferred from: code review of 0-1-bootstrap-monorepo-and-service-skeletons (2026-07-04)

- Telegram webhook has no secret-token validation (`apps/telegram-bot/src/index.ts:12`) — out of bootstrap scope
- Internal docs ingest endpoint has no authentication (`apps/docs-service/src/index.ts:18`) — internal-service hardening belongs to Epic 3
- ApiEnvelope construction is duplicated across services instead of a shared helper in contracts — AD-7 governance matures in later stories
- requestId middleware only wired in backend-api, not docs-service or telegram-bot — cross-service correlation is a follow-up consistency item
