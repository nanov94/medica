---
id: SPEC-medica
companions:
  - "../../planning-artifacts/prds/prd-medica-2026-07-04/prd.md"
  - "../../planning-artifacts/prds/prd-medica-2026-07-04/addendum.md"
  - "../../planning-artifacts/architecture/architecture-medica-2026-07-04/ARCHITECTURE-SPINE.md"
  - "../../planning-artifacts/architecture/architecture-medica-2026-07-04/ARCHITECTURE-EXPLAINER.md"
sources:
  - "../../planning-artifacts/briefs/brief-medica-2026-07-04/brief.md"
---

> **Canonical contract.** This SPEC and the files in `companions:` are the complete, preservation-validated contract for what to build, test, and validate. Source documents listed in frontmatter are for traceability only - consult them only if you need narrative rationale this contract intentionally omits.

# SPEC: Medica AI-first Personal Health Record

## Why

This work exists to solve a concrete user pain: personal medical data is fragmented across chats, galleries, files, and clinics, making it hard to reconstruct history and act confidently before doctor visits. Medica targets that gap with a Telegram-first personal health record that keeps longitudinal context and supports safer day-to-day understanding through informational AI guidance, while explicitly avoiding clinical diagnosis behavior.

## Capabilities

- **CAP-1**
  - **intent:** A user can create and maintain a personal medical profile in a Telegram Mini App and record health history over time.
  - **success:** A new user can onboard and add baseline profile plus first medical records in one session, and those records persist as user-scoped history.

- **CAP-2**
  - **intent:** A user can add medical events, diagnoses, allergies, medications, prescriptions, and observations as structured records.
  - **success:** Added records appear in the timeline and are queryable with consistent identifiers and timestamps.

- **CAP-3**
  - **intent:** A user can upload medical documents that are processed asynchronously into structured outputs without blocking the primary flow.
  - **success:** Upload is acknowledged immediately, processing state progresses through canonical job states, and resulting extracted data becomes available for timeline/search.

- **CAP-4**
  - **intent:** A user can retrieve relevant medical history quickly through timeline, search, and basic trends.
  - **success:** In validation runs, users can locate needed record/document within one minute in at least 80% of tested retrieval tasks.

- **CAP-5**
  - **intent:** A user can ask an AI assistant for contextual informational guidance grounded in personal health history.
  - **success:** AI responses reference user context when available, do not provide diagnosis/dosing/treatment instructions, and trigger explicit red-flag escalation behavior when required.

- **CAP-6**
  - **intent:** The system can evolve as independently deployable edge services while preserving data ownership and integration safety.
  - **success:** Services remain compatible under documented contracts (outbox -> queue -> idempotent apply, schema ownership, centralized public API boundary), with no direct cross-domain table coupling.

## Constraints

- Telegram Mini App is the v1 primary interaction surface; external clients route through `backend-api`.
- Deployment baseline is Cloudflare (Workers/Pages/Queues) plus Supabase (Postgres/Storage) with one project and schema-per-service boundaries.
- `telegram-bot` never writes directly to Supabase; docs-domain writes are owned by `docs-service`; cross-domain effects propagate only via integration events.
- AI behavior is informational guidance only; diagnosis, dosing, and treatment prescription are out of scope.
- User-facing core reads/writes must enforce per-user access isolation (RLS or audited equivalent policy checks).
- Document ingestion is async-first and must be retry-safe with idempotent consumer application by `event_id`.

## Non-goals

- Direct integrations with clinics/labs/state medical systems in v1.
- Telemedicine consultations and provider booking/payment flows.
- Wearable sync (Apple Health, Google Fit, smartwatch ecosystems) in v1.
- Multi-user collaborative editing of one medical profile in v1.

## Success signal

- Within the first 30-60 days, users consistently treat Medica as their primary personal medical history layer: most active users add repeated records/documents over time, return weekly, retrieve needed context quickly, and rely on AI summaries as context aid rather than diagnosis authority.

## Assumptions

- Freemium is required in v1, but exact free/premium boundaries will be finalized in implementation planning.
- Single-user-first scope is sufficient to validate retention and utility before family-profile expansion.
- Current Cloudflare/Supabase platform baselines remain suitable for v1 without introducing additional infrastructure providers.

## Open Questions

- What exact capability and quota boundaries separate free and premium plans in v1?
- What is the minimum red-flag rule set that must be hard-coded before first public beta?
- What storage and retention limits apply per user in the free tier?
- What beta rollout channel and cohort size are targeted for first 30-60 day signal collection?
