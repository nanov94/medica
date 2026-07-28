---
stepsCompleted: ['step-01-preflight', 'step-02-assess-and-harden']
lastStep: 'step-02-assess-and-harden'
lastSaved: '2026-07-28'
---

## Decision (user)
- Trunk = **main** (make it the GitHub default). Scope = fixes + minor improvements; **defer test/coverage/artifact + burn-in** work until an E2E framework exists.

## Branch reality
- `origin/main` = real trunk (init, Epic 0, design). Ahead of master by 3, behind by 1. `ci.yml` committed here.
- `origin/master` = accidental default (`origin/HEAD → master`). Only unique content: `3d334e6 Create README.md`.
- `add-ci-cd` (working branch) = at origin/main + uncommitted: modified `ci.yml`, new untracked `deploy.yml` (the good CI/deploy split), `.nvmrc`, and _bmad churn.

## Pipeline assessment — design is sound
- ci.yml: PR + push(branches-ignore main) → paths-filter → quality (lint/typecheck/build/test) + noop. Correct for main-default.
- deploy.yml: push main → per-service Cloudflare deploy, path-gated. 3 workers have wrangler.toml; web uses `wrangler pages deploy` (no config needed).

## Applied in-repo
- Added `.nvmrc` = 22 to kill local(24)/CI(22) Node drift.

## Handoff (GitHub settings — user action; not automatable here)
1. Repo Settings → Branches → set **default branch = main**.
2. Preserve README: `git cherry-pick 3d334e6` onto main (or recreate), then retire/delete `master`.
3. Branch protection on `main`: require PR + passing **quality** status check. This closes the only real gap — a direct push to main deploys without CI (ci.yml ignores main; deploy.yml has no quality gate). Protection is preferred over re-running quality inside deploy (keeps deploy lean, avoids double build).
4. Commit `ci.yml`/`deploy.yml`/`.nvmrc` on add-ci-cd → PR into main.

## Environment variables — two tiers
### Tier 1 — GitHub Actions secrets (deploy.yml reads these)
- `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` (wrangler auth)
- `VITE_BACKEND_API_BASE_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (web build-time; deploy.yml uses `secrets.*` — was `vars.*` in old ci.yml, so must be repopulated in Secrets)

### Tier 2 — Cloudflare Worker runtime secrets (NOT set by CI; provision once via wrangler)
- backend-api / docs-service: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`
- telegram-bot: `TELEGRAM_BOT_TOKEN`, `BACKEND_API_BASE_URL`

### Tier 3 — Supabase Edge Function secrets (separate runtime; scripts/set-supabase-secrets.sh)
- `TELEGRAM_BOT_TOKEN`, `OPENAI_API_KEY`, `WEBHOOK_SECRET`, `STORAGE_BUCKET`
- ⚠️ script defaults to stale `apps/api/.dev.vars` (apps/api does not exist) — pass a real vars file or fix the default.

## Applied in this session (env follow-up)
- Portable `scripts/set-cloudflare-secrets.sh` already existed → rewired npm `secrets:cf:*` from PowerShell to `bash scripts/set-cloudflare-secrets.sh` (works on macOS/Linux/CI).
- `chmod +x` on all `scripts/*.sh`.
- Removed misleading `DOCS_EVENTS_QUEUE` from `apps/docs-service/.env.example` (it is a queue binding in wrangler.toml, not a secret).

# CI/CD Pipeline Progress — medica

## Step 01 — Preflight

### Repository
- Git repo: present. Remote: `git@github.com:nanov94/medica.git` (github.com → `github-actions`).
- Default branch (origin/HEAD): **master**. Both `main` and `master` exist on remote.

### Stack
- `test_stack_type`: **fullstack** (npm workspaces monorepo).
- Apps: `backend-api`, `docs-service`, `telegram-bot` (Cloudflare Workers), `web` (Vite + Cloudflare Pages).
- Package: `contracts`.
- Node: local v24; CI pins Node **22**. No `.nvmrc`.

### Test framework
- `test_framework`: **node:test** (`node --test`) for unit tests. tsc build gate.
- No E2E framework (Playwright/Cypress) present yet. Frameworks scaffold belongs to `bmad-testarch-framework`.

### Local test run
- `npm run test` (all workspaces): **PASS** (0 tests — skeletons, all green).

### CI platform
- **github-actions** — existing workflows found: `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`.

### Existing pipeline assessment
- ci.yml: paths-filter → quality job (lint, typecheck, build, test). Concurrency + cancel-in-progress. Triggers: PRs + push `branches-ignore: [main]`.
- deploy.yml: per-service Cloudflare deploy gated by paths-filter. Triggers: push `branches: [main]` + workflow_dispatch.

### ⚠️ Findings (branch-name mismatch)
1. **deploy.yml triggers on `main`, but default branch is `master`** → deploys never fire on the real default branch.
2. **ci.yml ignores `main`, but default is `master`** → CI still runs on `master` pushes (double-run risk vs deploy once deploy branch is fixed).

### Decision pending
Existing CI found → update in place (recommended) vs replace. Burn-in loops + artifact upload deferred until an E2E framework exists.
