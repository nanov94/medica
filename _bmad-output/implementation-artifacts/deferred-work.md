# Deferred Work Ledger

## Deferred from: code review of 0-1-bootstrap-monorepo-and-service-skeletons (2026-07-04)

- Telegram webhook has no secret-token validation (`apps/telegram-bot/src/index.ts:12`) — out of bootstrap scope
- Internal docs ingest endpoint has no authentication (`apps/docs-service/src/index.ts:18`) — internal-service hardening belongs to Epic 3
- ApiEnvelope construction is duplicated across services instead of a shared helper in contracts — AD-7 governance matures in later stories
- requestId middleware only wired in backend-api, not docs-service or telegram-bot — cross-service correlation is a follow-up consistency item

## Deferred from: i18n and application themes (2026-08-02)

- source_spec: none
  summary: Implement Light, Dark, System, and Sage application themes with Telegram host integration and profile persistence.
  evidence: Theme support is independently shippable from i18n and remains blocked until approved Light and Dark semantic palettes are added to the Design System.
- source_spec: none
  summary: Synchronize the selected locale through the authenticated user profile for both the Mini App and Telegram bot.
  evidence: Stories 1.1 and 1.2 have not yet implemented authentication, profile persistence, Supabase migrations, RLS, or the profile preferences API required for authoritative cross-device synchronization.
