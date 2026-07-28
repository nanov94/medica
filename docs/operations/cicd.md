# CI/CD

Medica deploys to Cloudflare on merge to `main`, following the same pattern as health-bot.

## Workflows

| Workflow | File | When | What |
|----------|------|------|------|
| CI | [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) | PR / push to branches other than `main` | lint → typecheck → build → test (if `apps/` / `packages/` changed) |
| Deploy | [`.github/workflows/deploy.yml`](../../.github/workflows/deploy.yml) | push to `main` (matching paths) or manual **Run workflow** | path-filtered parallel deploy |

Deploy does **not** re-run quality. Rely on PR checks (and branch protection on `main`) before merge.

### Path filters (Deploy)

| Path change | Jobs |
|-------------|------|
| `apps/backend-api/**` | `deploy-backend-api` |
| `apps/docs-service/**` | `deploy-docs-service` |
| `apps/telegram-bot/**` | `deploy-telegram-bot` |
| `apps/web/**` | `deploy-web` |
| `packages/**` | **all** CF services above |

## Targets

| App | Platform | Name |
|-----|----------|------|
| `apps/backend-api` | Worker | `medica-backend-api` |
| `apps/docs-service` | Worker | `medica-docs-service` |
| `apps/telegram-bot` | Worker | `medica-telegram-bot` |
| `apps/web` | Pages (Direct Upload) | `medica-web` |

## GitHub setup (one-time)

1. Create Environment **`production`**: Settings → Environments → New environment → `production`.
2. Add secrets to that environment (or repo Secrets → Actions):

| Secret | Required | Purpose |
|--------|----------|---------|
| `CLOUDFLARE_API_TOKEN` | yes | Workers + Pages Edit |
| `CLOUDFLARE_ACCOUNT_ID` | yes | Cloudflare Account ID |
| `VITE_BACKEND_API_BASE_URL` | for web | baked into WebApp build |
| `VITE_SUPABASE_URL` | for web | baked into WebApp build |
| `VITE_SUPABASE_ANON_KEY` | for web | baked into WebApp build |

3. Recommended: branch protection on `main` with required status check = CI `quality`.

Worker **runtime** secrets (`SUPABASE_*`, `TELEGRAM_BOT_TOKEN`, etc.) live only in Cloudflare — not in GitHub Actions:

```bash
./scripts/set-cloudflare-secrets.sh
```

(or the PowerShell variants via `npm run secrets:cf:*`).

## Local deploy

```bash
# single service
npm run deploy:backend-api
npm run deploy:docs-service
npm run deploy:telegram-bot
npm run deploy:web

# all
npm run deploy:all
```

Requires `wrangler` auth (`npx wrangler login` or `CLOUDFLARE_API_TOKEN`).

After bot deploy, register webhook (if not done via CI):

```bash
TELEGRAM_BOT_TOKEN=xxx ./scripts/set-telegram-webhook.sh https://medica-telegram-bot.<account>.workers.dev
```

## Out of scope (for now)

- Supabase `db push` in CI (no `supabase/migrations` yet)
- Preview / staging environments
- Release / semver bump workflow
