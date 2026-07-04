---
name: 'Medica v1'
type: architecture-spine
purpose: build-substrate
altitude: feature
paradigm: 'service-oriented edge architecture in monorepo'
scope: 'Medica v1 Telegram Mini App + Backend API + Supabase'
status: final
created: '2026-07-04'
updated: '2026-07-04'
binds: [FR-001, FR-004, FR-006, FR-007, FR-011, FR-013, FR-015, FR-017, NFR-001, NFR-003]
sources:
  - '_bmad-output/planning-artifacts/prds/prd-medica-2026-07-04/prd.md'
companions:
  - '_bmad-output/planning-artifacts/architecture/architecture-medica-2026-07-04/ARCHITECTURE-EXPLAINER.md'
---

# Architecture Spine — Medica v1

## Design Paradigm

- Edge-first service-oriented system in a single monorepo.
- External clients are thin adapters (`apps/web`, `apps/telegram-bot`).
- Domain ownership is split by service boundaries (`apps/backend-api`, `apps/docs-service`).
- Data platform is centralized physically (one Supabase project) and partitioned logically (schema-per-service).

## Invariants & Rules

```mermaid
flowchart LR
  User[User]
  Web[apps/web]
  Bot[apps/telegram-bot]
  API[apps/backend-api]
  Docs[apps/docs-service]
  Q[Cloudflare Queue]
  DB[(Supabase Postgres)]
  ST[(Supabase Storage)]

  User --> Web
  User --> Bot
  Web --> API
  Bot --> API
  API --> DB
  Docs --> DB
  Docs --> ST
  Docs --> Q
  Q --> API
```

### AD-1 — External API surface is centralized in backend-api [ADOPTED]

- **Binds:** FR-001, FR-011, FR-013, all external request paths
- **Prevents:** competing public APIs and duplicated auth/business rules across clients
- **Rule:** `apps/web` and `apps/telegram-bot` call only `apps/backend-api`; `apps/docs-service` is internal-only and not exposed as a public client API.
- **Evidence:** Cloudflare Workers service boundaries and edge execution model verified 2026-07-04 ([docs](https://developers.cloudflare.com/workers/reference/how-workers-works/)); PRD routing assumptions in source PRD.

### AD-2 — Write ownership is service-owned [ADOPTED]

- **Binds:** FR-004, FR-006, FR-007, FR-015
- **Prevents:** cross-service table coupling and accidental ownership drift
- **Rule:** `apps/backend-api` writes core domain data; `apps/docs-service` writes only docs-owned data (`docs` schema tables like `medical_documents`, `document_jobs`, `document_chunks`); `apps/telegram-bot` never writes to Supabase directly.
- **Evidence:** User-confirmed ownership split during coaching; Supabase service-role + schema grant model validated against platform docs.

### AD-3 — Single Supabase project with schema-per-service boundaries [ADOPTED]

- **Binds:** NFR-001, NFR-003, all persistence boundaries
- **Prevents:** uncontrolled cross-domain writes and ambiguous data ownership in one physical database
- **Rule:** One Supabase Postgres project is used in v1, with at least `core`, `docs`, and `integration` schemas; each service role has least-privilege grants only for owned schemas and required read paths.
- **Evidence:** Supabase Postgres 17 line validated 2026-07-04 ([versions](https://github.com/supabase/supabase/blob/master/docker/versions.md)); upgrade/support posture checked ([docs](https://supabase.com/docs/guides/platform/upgrading)).

### AD-4 — Inter-service effects use Outbox -> Queue -> Idempotent Apply [ADOPTED]

- **Binds:** FR-007, FR-015, FR-017, NFR-003
- **Prevents:** lost side effects, at-least-once duplicates, and tight runtime coupling between services
- **Rule:** Cross-domain effects are captured transactionally in `integration_events` outbox, delivered through Cloudflare Queue, and consumed idempotently by `(consumer_name, event_id)` unique key with processed-event tracking; event streams requiring order must carry `sequence_no` per aggregate key, and failed applies route to DLQ/alerting path.
- **Evidence:** Cloudflare Queue at-least-once delivery model verified 2026-07-04; architecture decision explicitly chosen by user in coaching.

### AD-5 — Security boundary combines RLS and service-role isolation [ADOPTED]

- **Binds:** NFR-001, NFR-003, all user-facing reads/writes
- **Prevents:** unauthorized access to PHI and privilege escalation through internal services
- **Rule:** RLS is mandatory for user-facing `core` data; service roles are used for server-to-server operations with least privilege; only `apps/backend-api` can perform cross-domain writes into `core`; user-serving read paths must use user-context policy checks (RLS or audited equivalent) and must not return raw service-role broad reads.
- **Evidence:** Supabase RLS model and Postgres policy behavior verified 2026-07-04 ([docs](https://supabase.com/docs/guides/database/postgres/row-level-security)).

### AD-6 — Document ingestion UX is async-first [ADOPTED]

- **Binds:** FR-006, FR-007, FR-011
- **Prevents:** blocking user flows on heavy parsing/indexing and timeout-prone synchronous chains
- **Rule:** Upload is acknowledged immediately; parsing/chunking/indexing run in background jobs; user-visible status is derived from job state transitions.
- **Evidence:** User-confirmed async-first choice; queue-backed async processing aligned with AD-4 delivery model.

### AD-7 — Contract governance is centralized and versioned

- **Binds:** FR-001, FR-007, FR-015, all API/event schemas
- **Prevents:** producer-consumer drift from implicit or breaking contract changes
- **Rule:** Canonical API and event schemas live in `packages/contracts`; contracts use semantic versioning; breaking changes require deprecation window with dual-publish/read compatibility; unknown major versions are rejected and routed to DLQ/alerts.
- **Evidence:** Adversarial reviewer finding on protocol drift risk resolved by explicit governance AD.

### AD-8 — Document job state machine is canonical

- **Binds:** FR-006, FR-007, FR-011
- **Prevents:** incompatible client/service interpretations of ingestion progress
- **Rule:** Canonical states are `queued -> processing -> parsed -> indexed -> completed` with terminal failure states `failed_retriable` or `failed_terminal`; clients map only through this canonical model, and new states require contract version bump.
- **Evidence:** Adversarial reviewer finding on AD-6 under-specification resolved with explicit finite state model.

### AD-9 — Cross-schema reads use published interfaces

- **Binds:** FR-011, FR-013, FR-015
- **Prevents:** brittle raw-table coupling across service schemas
- **Rule:** Cross-service reads occur only through versioned published DB interfaces (views/functions/materialized projections) owned by producer schema; direct raw table coupling across bounded contexts is disallowed.
- **Evidence:** Adversarial reviewer finding on schema drift risk resolved with interface contract boundary.

### AD-10 — Runtime baseline changes are coordinated

- **Binds:** all deployable units sharing contracts (`apps/web`, `apps/telegram-bot`, `apps/backend-api`, `apps/docs-service`)
- **Prevents:** incompatible behavior caused by unsynchronized runtime baseline updates
- **Rule:** Deployable units must pin approved runtime baselines per release train; compatibility date/runtime bumps are coordinated changes with contract regression checks across impacted services.
- **Evidence:** Cloudflare compatibility date behavior verified 2026-07-04 ([docs](https://developers.cloudflare.com/workers/configuration/compatibility-dates/)).

## Consistency Conventions

| Concern | Convention |
| --- | --- |
| Naming (entities, files, interfaces, events) | Service directories live under `apps/<service-name>`; integration events use `<bounded_context>.<entity>.<past_tense>` (example: `docs.document_parsed`). |
| Data & formats (ids, dates, error shapes, envelopes) | IDs default to UUIDv7; on PG17 use app-generated UUIDv7 (fallback UUIDv4 only if approved and documented per-entity); timestamps are UTC ISO-8601; API envelope is `{ data, error, meta }` where `error={code,message,details?}` and `meta={request_id,timestamp,version}`; events include `{ event_id, event_type, occurred_at, producer, payload_version, payload }`. |
| State & cross-cutting (mutation, errors, logging, config, auth) | Mutations are command-style at service boundary; retries must be idempotent; every async handler logs `event_id` and correlation id; secrets are bound per-service through Cloudflare/Supabase managed secrets. |

## Stack

| Name | Version |
| --- | --- |
| Cloudflare Workers runtime | compatibility_date `2026-07-04` baseline |
| Cloudflare Pages | baseline verified `2026-07-04` |
| React | 19.2.7 |
| Hono (`apps/backend-api`) | 4.12.27 |
| Supabase Postgres | 17.x line |
| Supabase Storage API | baseline verified `2026-07-04` |
| Cloudflare Queues | baseline verified `2026-07-04` |

## Structural Seed

```mermaid
flowchart TB
  subgraph CF[Cloudflare]
    FE[Pages: apps/web]
    BOT[Worker: apps/telegram-bot]
    API[Worker: apps/backend-api]
    DOCS[Worker: apps/docs-service]
    QUEUE[Queues: docs-events]
  end

  subgraph SB[Supabase]
    PG[(Postgres schemas: core/docs/integration)]
    OBJ[(Storage bucket: medical-documents)]
  end

  FE --> API
  BOT --> API
  DOCS --> PG
  DOCS --> OBJ
  DOCS --> QUEUE
  API --> PG
  QUEUE --> API
```

```text
apps/
  web/             # React Telegram Mini App UI
  telegram-bot/    # Telegram webhook/update adapter
  backend-api/     # Public API, authz, core domain orchestration
  docs-service/    # Document ingestion, parsing, chunking, indexing
packages/
  contracts/       # Shared API and event contracts (types/schemas)
  observability/   # Logging/tracing utilities and correlation helpers
```

## Capability → Architecture Map

| Capability / Area | Lives in | Governed by |
| --- | --- | --- |
| Identity/profile and user-facing access | `apps/backend-api`, `apps/web`, `apps/telegram-bot` | AD-1, AD-5 |
| Medical record capture (core events/diagnoses/meds/allergies) | `apps/backend-api`, `core` schema | AD-2, AD-3, AD-5 |
| Document ingest + extraction pipeline | `apps/docs-service`, `docs` schema, Supabase Storage | AD-2, AD-3, AD-6 |
| Cross-domain propagation from docs to core timeline | `integration_events`, Cloudflare Queue, `apps/backend-api` consumers | AD-4, AD-5 |
| Timeline/search/analytics read paths | `apps/backend-api`, `apps/web`, `apps/telegram-bot` | AD-1, AD-3 |
| AI contextual guidance and red-flag escalation | `apps/backend-api` + event-fed context | AD-4, AD-5 |

## Deferred

- Freemium boundary specifics (feature gating vs usage limits) are deferred to product monetization iteration.
- Exact RLS policy statements per table are deferred to implementation stories (invariant is fixed; policy details are not).
- Search/indexing engine choice for document chunks (pure Postgres vs external vector stack) is deferred; event and ownership boundaries remain fixed, and PG17 extension compatibility must be verified before choosing a vector/search path.
- Multi-profile/family support model is deferred beyond single-user-first v1.
- Regional deployment topology and disaster recovery runbooks are deferred to operations hardening phase.
