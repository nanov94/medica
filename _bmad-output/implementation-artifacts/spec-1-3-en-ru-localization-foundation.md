---
title: 'Story 1.3 EN/RU localization foundation'
type: 'feature'
created: '2026-08-02'
status: 'done'
review_loop_iteration: 0
baseline_commit: 'b3bf1575f1cdbe9cefc8871eaf572f3d92f53f6a'
context:
  - '{project-root}/_bmad-output/implementation-artifacts/epic-1-context.md'
---

<frozen-after-approval reason="human-owned intent — do not modify unless human renegotiates">

## Intent

**Problem:** The Mini App and Telegram bot contain embedded English text and have no shared locale model, Russian fallback, runtime language switching, locale-aware formatting, or persistence.

**Approach:** Establish a typed EN/RU catalog shared by web and bot, add React i18n bindings and Telegram-aware locale resolution to the Mini App, and localize existing bot-facing messages. Apply a locally saved preference immediately; defer authoritative profile synchronization until Stories 1.1 and 1.2 provide authentication and profile APIs.

## Boundaries & Constraints

**Always:** Support only `ru` and `en`; use Russian as deterministic fallback; resolve startup locale as local preference, then supported Telegram `language_code`, then Russian; update `<html lang>` when locale changes; use `Intl` for locale-sensitive values; bundle catalogs for Cloudflare/Vite; keep missing-key logs free of user data and PHI; source existing user-facing web and bot strings from the shared catalog.

**Ask First:** Expanding supported locales, introducing server persistence before Stories 1.1–1.2, or changing the Russian fallback policy.

**Never:** Implement themes in this change; build auth/profile/Supabase infrastructure; translate user-entered medical content; fetch catalogs at runtime; expose raw translation keys to users; treat browser locale as authoritative over Telegram.

## I/O & Edge-Case Matrix

| Scenario | Input / State | Expected Output / Behavior | Error Handling |
|----------|---------------|----------------------------|----------------|
| Saved locale | Valid `ru` or `en` in local storage | Use it immediately | None |
| Telegram bootstrap | No saved value; Telegram locale `en`, `en-US`, or `ru` | Normalize to `en` or `ru` | Unsupported/missing value falls back to `ru` |
| Corrupt preference | Invalid/unreadable local value | Use Telegram locale, then `ru` | Do not break startup |
| Runtime switch | User selects another supported locale | UI and document language update without reload; choice persists | Storage failure keeps in-memory choice |
| Missing message | Selected catalog lacks a key | Render Russian value and emit key-only diagnostic | If absent in Russian too, render a safe generic Russian message |
| Bot message | Handler requests a catalog key with a supported/unsupported locale | Return localized/Russian text | Never expose a raw key |

</frozen-after-approval>

## Code Map

- `packages/contracts/src/localization.ts` -- shared locale types, catalogs, resolution, translation, and formatters.
- `packages/contracts/src/localization.test.ts` -- key parity, fallback, normalization, and formatting tests.
- `packages/contracts/src/index.ts` -- localization public exports.
- `apps/web/src/i18n/` -- i18next initialization, Telegram locale access, storage, and React integration.
- `apps/web/src/components/LanguageSwitcher.tsx` -- accessible settings control.
- `apps/web/src/main.tsx` -- provider/bootstrap and migration of existing copy.
- `apps/web/index.html` -- Russian-safe static document fallback.
- `apps/telegram-bot/src/index.ts` -- catalog-backed existing response text.
- `_bmad-output/implementation-artifacts/deferred-work.md` -- records profile synchronization and theme follow-ups.

## Tasks & Acceptance

**Execution:**
- [x] `packages/contracts/src/localization.ts`, `packages/contracts/src/index.ts`, and contract tests -- add a Cloudflare-safe typed catalog API with EN/RU parity, normalization, Russian fallback, missing-key callback, and `Intl` helpers.
- [x] `apps/web/package.json` and `apps/web/src/i18n/*` -- add i18next/React bindings, Telegram-first resolution, safe local persistence, document-language synchronization, and test coverage.
- [x] `apps/web/src/components/LanguageSwitcher.tsx`, `apps/web/src/main.tsx`, and `apps/web/index.html` -- expose the switch in settings-style UI and migrate all current copy and metadata.
- [x] `apps/telegram-bot/package.json`, `apps/telegram-bot/src/index.ts`, and focused tests -- consume the shared catalog for current user-facing bot responses with Russian fallback.
- [x] Run workspace lint, typecheck, tests, and build; fix only regressions caused by this story.

**Acceptance Criteria:**
- Given no valid saved preference, when the Mini App starts with a supported Telegram locale, then it renders that locale; unsupported or absent Telegram locale renders Russian.
- Given a running Mini App, when the user switches language, then all current UI copy and `<html lang>` change without reload and survive the next local launch.
- Given any missing selected-locale message, when it is rendered by web or bot, then Russian text is used and only the key is reported diagnostically.
- Given dates, times, numbers, units, or plurals are formatted, when the active locale changes, then output follows the corresponding `Intl` locale.
- Given the repository checks run, when catalogs differ in keys or embedded current UI/bot strings bypass the catalog, then automated checks fail where mechanically enforceable.

## Spec Change Log

## Design Notes

The shared package owns framework-neutral locale semantics and message keys. React-specific lifecycle and persistence stay in `apps/web`; bot handlers consume the framework-neutral translator. A future profile adapter may replace local-only authority without changing catalog consumers.

## Verification

**Commands:**
- `npm run lint` -- expected: all workspaces pass.
- `npm run typecheck` -- expected: all workspaces pass.
- `npm run test` -- expected: locale and existing tests pass.
- `npm run build` -- expected: all workspaces build successfully.

## Suggested Review Order

**Shared locale contract**

- Start with typed catalogs, fallback policy, normalization, and locale-aware formatters.
  [`localization.ts:1`](../../packages/contracts/src/localization.ts#L1)

- Verify missing-key, locale resolution, medical-unit, and plural-form coverage.
  [`localization.test.ts:17`](../../packages/contracts/src/localization.test.ts#L17)

**Mini App integration**

- Follow Telegram/local preference bootstrap into the React i18n provider.
  [`main.tsx:28`](../../apps/web/src/main.tsx#L28)

- Review selected-locale diagnostics and Russian fallback behavior.
  [`index.ts:40`](../../apps/web/src/i18n/index.ts#L40)

- Confirm only explicit user selection becomes a persisted preference.
  [`LanguageSwitcher.tsx:13`](../../apps/web/src/components/LanguageSwitcher.tsx#L13)

- Inspect storage failures and startup precedence at the browser boundary.
  [`locale.ts:15`](../../apps/web/src/i18n/locale.ts#L15)

**Telegram bot boundary**

- Review update-shape locale extraction and malformed webhook handling.
  [`index.ts:33`](../../apps/telegram-bot/src/index.ts#L33)

- Verify bot fallback and Telegram update variants through focused tests.
  [`index.test.ts:5`](../../apps/telegram-bot/src/index.test.ts#L5)
