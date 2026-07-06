---
baseline_commit: c3dfc58b1147399d34b6ded965a22de88c545544
---

# Story 0.1: Bootstrap Monorepo and Service Skeletons

Status: done

<!-- Note: Validation is optional. Run validate-create-story for quality check before dev-story. -->

## Story

As a development team,
I want a baseline monorepo with core service skeletons and shared contracts package,
so that implementation can start consistently across epics without setup ambiguity.

## Acceptance Criteria

1. Given an empty or initial repository state, when bootstrap is executed, then monorepo structure exists with `apps/web`, `apps/telegram-bot`, `apps/backend-api`, `apps/docs-service`, and `packages/contracts`, and each service has runnable minimal scaffold and environment template, with `apps/backend-api` initialized on Hono baseline.
2. Given the baseline setup is completed, when CI or local verification command runs, then all service skeletons pass baseline build and lint checks, and shared contract package is importable by backend-api and docs-service without manual patching.

## Tasks / Subtasks

- [x] Task 1: Initialize workspace and package manager foundation (AC: #1, #2)
  - [x] Decide and initialize workspace manager (`pnpm` workspace preferred for monorepo efficiency).
  - [x] Create root manifests/config: `package.json`, workspace file, base TypeScript config, lint/format config.
  - [x] Add root scripts for lint, typecheck, build, test placeholders.
- [x] Task 2: Scaffold `apps/backend-api` on Hono + Cloudflare Workers baseline (AC: #1, #2)
  - [x] Create worker project scaffold with Hono routing, health endpoint, and typed env bindings.
  - [x] Add Wrangler config with `compatibility_date` baseline from architecture.
  - [x] Add minimal error-envelope and request-id middleware stubs aligned to architecture conventions.
- [x] Task 3: Scaffold remaining app services (`apps/web`, `apps/telegram-bot`, `apps/docs-service`) (AC: #1, #2)
  - [x] `apps/web`: minimal React app shell for Telegram Mini App context.
  - [x] `apps/telegram-bot`: minimal Worker webhook adapter scaffold.
  - [x] `apps/docs-service`: minimal Worker app skeleton for async doc pipeline entrypoints.
- [x] Task 4: Create shared contracts package and dependency wiring (AC: #1, #2)
  - [x] Scaffold `packages/contracts` with versioned API/event schema placeholders.
  - [x] Export example shared types usable by backend-api and docs-service.
  - [x] Verify workspace import resolution without manual path hacks.
- [x] Task 5: Establish environment templates and baseline CI validation (AC: #2)
  - [x] Add `.env.example`/binding templates per service (without secrets).
  - [x] Create CI workflow or local equivalent to run lint + typecheck + build across all apps.
  - [x] Ensure all baseline checks pass in a clean clone.

### Review Findings

- [x] [Review][Decision] npm workspaces chosen instead of pnpm — **Resolved:** team approved npm workspaces as the monorepo package manager (2026-07-04).
- [x] [Review][Patch] docs-service queue binding missing in wrangler.toml [`apps/docs-service/wrangler.toml:1`] — **Resolved:** queue producer binding added.
- [x] [Review][Patch] CI pipeline does not run tests [`.github/workflows/ci.yml:20`] — **Resolved:** `npm run test` added to CI.
- [x] [Review][Patch] backend-api missing global error envelope handler [`apps/backend-api/src/index.ts:12`] — **Resolved:** `app.onError` with envelope response added.
- [x] [Review][Patch] docs-service ingest route has no error handling for queue send failures [`apps/docs-service/src/index.ts:28`] — **Resolved:** queue send wrapped in `try/catch` with 502 envelope.
- [x] [Review][Patch] No runtime smoke test proving @medica/contracts import in docs-service [`apps/docs-service/package.json:11`] — **Resolved:** runtime smoke test added and wired in test script.
- [x] [Review][Patch] contracts package main/types point to raw TypeScript source [`packages/contracts/package.json:6`] — **Resolved:** entrypoints now target `dist/`.
- [x] [Review][Defer] Telegram webhook has no secret-token validation [`apps/telegram-bot/src/index.ts:12`] — deferred, out of bootstrap scope
- [x] [Review][Defer] Internal docs ingest endpoint has no authentication [`apps/docs-service/src/index.ts:18`] — deferred, internal-service hardening belongs to Epic 3
- [x] [Review][Defer] ApiEnvelope construction is duplicated across services instead of a shared helper in contracts — deferred, AD-7 governance matures in later stories
- [x] [Review][Defer] requestId middleware only wired in backend-api, not docs-service or telegram-bot — deferred, cross-service correlation is a follow-up consistency item

## Senior Developer Review (AI)

**Review outcome:** Approved after patches
**Review date:** 2026-07-04
**Reviewer model:** claude-sonnet-5-thinking-high

### Action Items

- [x] [High] Add `DOCS_EVENTS_QUEUE` producer binding to docs-service wrangler config
- [x] [Medium] Add `npm run test` step to CI workflow
- [x] [Medium] Add `app.onError` envelope handler to backend-api
- [x] [Medium] Wrap docs-service queue send in try/catch with envelope error response
- [x] [Medium] Add docs-service smoke test importing `@medica/contracts`
- [x] [Medium] Point contracts package entry to `dist/` output
- [x] [Decision] Confirm npm workspaces as the approved package manager (pnpm was story-preferred) — **Resolved:** npm approved by team (2026-07-04).

## Dev Notes

- **Story classification:** foundation/bootstrap story (non-FR). It exists to unblock all feature stories and reduce implementation divergence.
- **Target artifacts:** this is a greenfield setup; expected output is new file creation, not existing code refactors.
- **Stack guardrails from architecture:**
  - Cloudflare Workers/Pages/Queues baseline and Supabase platform assumptions are fixed in architecture.
  - `apps/backend-api` must use Hono baseline.
  - Service layout and contract package paths are normative (`apps/*`, `packages/contracts`).
- **Do not overbuild in bootstrap:**
  - No full domain implementation, no complete DB schema rollout, no production-ready business logic.
  - Focus on runnable skeleton + CI confidence + shared contract importability.
- **2-developer friendly baseline:** keep per-app scripts and ownership boundaries clear so two engineers can start parallel stories immediately after this one.

### Technical Requirements

- Baseline framework and platform requirements:
  - `apps/backend-api`: Hono (architecture stack baseline).
  - Worker services use Cloudflare Worker-compatible runtime setup.
  - `apps/web` uses React baseline from architecture.
- Monorepo must support:
  - consistent dependency installation from root,
  - root-level lint/typecheck/build orchestration,
  - local per-app run commands.
- Shared contract package must be first-class:
  - typed exports for API/event contracts,
  - importable from backend-api and docs-service without manual bundler alias hacks.

### Architecture Compliance

- Preserve architecture invariants while scaffolding:
  - External API boundary centered on `apps/backend-api`.
  - `apps/docs-service` remains internal service skeleton (no public client-facing API).
  - Contract governance path begins in `packages/contracts`.
- This story sets substrate for AD-7/AD-10 readiness:
  - contract package and runtime baseline coordination must be easy to enforce in subsequent stories.

### Library/Framework Requirements

- Hono baseline for backend API (`apps/backend-api`) aligned to architecture decision.
- React baseline for `apps/web`.
- TypeScript-first setup across apps and packages.
- Prefer tooling compatible with Cloudflare Workers deployment model and local emulation.

### File Structure Requirements

- Required top-level structure (minimum):
  - `apps/web`
  - `apps/telegram-bot`
  - `apps/backend-api`
  - `apps/docs-service`
  - `packages/contracts`
- Add only files necessary for compile/run/lint baseline; avoid adding story-unrelated modules.

### Testing Requirements

- Baseline validation for this story:
  - root lint passes,
  - root typecheck passes,
  - root build (or per-app build checks) passes.
- Smoke-level checks:
  - backend-api health route responds in local dev,
  - contracts package imports resolve in backend-api and docs-service.

### Project Structure Notes

- This is the first implementation story in a greenfield project; there are no prior story artifacts to preserve.
- No detected existing app structure in repository root at planning time; treat bootstrap as authoritative initial shape.

### References

- Epic and story source: `_bmad-output/planning-artifacts/epics.md` (Epic 0, Story 0.1).
- Architecture constraints and stack: `_bmad-output/planning-artifacts/architecture/architecture-medica-2026-07-04/ARCHITECTURE-SPINE.md`.
- Product/scope context: `_bmad-output/specs/spec-medica/SPEC.md` and `_bmad-output/planning-artifacts/prds/prd-medica-2026-07-04/prd.md`.

## Dev Agent Record

### Agent Model Used

gpt-5.3-codex

### Debug Log References

- Sprint source key: `0-1-bootstrap-monorepo-and-service-skeletons`
- Story generated from first backlog item in sprint-status sequence
- Root checks executed: `npm run lint`, `npm run typecheck`, `npm run build`, `npm run test`

### Completion Notes List

- Bootstrapped npm workspaces monorepo with required `apps/*` and `packages/contracts` structure.
- Workspace manager selected: npm workspaces (compatible with current environment and ready for migration to pnpm if team policy changes).
- Implemented `apps/backend-api` with Hono, `/health` endpoint, request-id middleware, and envelope-style responses.
- Added `apps/web`, `apps/telegram-bot`, and `apps/docs-service` minimal runnable scaffolds with Worker/Page-ready configs.
- Created shared contracts package and wired imports in backend and docs service.
- Added per-service `.env.example` templates and CI pipeline at `.github/workflows/ci.yml`.
- Added smoke test for backend health endpoint and validated all root quality gates pass.

### File List

- `_bmad-output/implementation-artifacts/0-1-bootstrap-monorepo-and-service-skeletons.md`
- `_bmad-output/implementation-artifacts/sprint-status.yaml`
- `.gitignore`
- `.github/workflows/ci.yml`
- `package.json`
- `package-lock.json`
- `tsconfig.base.json`
- `eslint.config.mjs`
- `apps/backend-api/.env.example`
- `apps/backend-api/package.json`
- `apps/backend-api/tsconfig.json`
- `apps/backend-api/wrangler.toml`
- `apps/backend-api/src/index.ts`
- `apps/backend-api/src/health.test.ts`
- `apps/docs-service/.env.example`
- `apps/docs-service/package.json`
- `apps/docs-service/tsconfig.json`
- `apps/docs-service/wrangler.toml`
- `apps/docs-service/src/index.ts`
- `apps/docs-service/src/contracts-import.test.ts`
- `apps/telegram-bot/.env.example`
- `apps/telegram-bot/package.json`
- `apps/telegram-bot/tsconfig.json`
- `apps/telegram-bot/wrangler.toml`
- `apps/telegram-bot/src/index.ts`
- `apps/web/.env.example`
- `apps/web/package.json`
- `apps/web/tsconfig.json`
- `apps/web/vite.config.ts`
- `apps/web/index.html`
- `apps/web/src/main.tsx`
- `packages/contracts/package.json`
- `packages/contracts/tsconfig.json`
- `packages/contracts/src/index.ts`

## Change Log

- 2026-07-04: Implemented Story 0.1 bootstrap monorepo foundation, service scaffolds, contracts package wiring, env templates, and baseline CI/test validations.
- 2026-07-04: Code review patches applied (queue binding, CI test stage, backend onError envelope, docs queue error handling, docs contracts runtime smoke test, contracts dist entrypoints).
