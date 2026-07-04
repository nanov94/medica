# Medica v1 Architecture Explainer (for dev team)

## What this spine locks

- Public API surface is centralized in `apps/backend-api`.
- `apps/docs-service` is autonomous for docs-domain storage and processing.
- Cross-domain propagation is event-driven, not direct table writes.
- One Supabase project is used, but ownership is isolated by schema and service role.
- Security relies on mandatory RLS for user-facing core data and least-privilege service roles.

## Why this keeps teams from drifting

- Frontend and bot cannot bypass domain policy because they only call `backend-api`.
- Docs pipeline can evolve independently (bulk ingestion/chunking) without coupling core writes.
- Outbox + queue + idempotent apply gives reliable async integration with retry safety.
- Schema ownership avoids "everyone writes everywhere" anti-pattern in shared Postgres.

## Implementation checklist for first stories

- Create monorepo skeleton under `apps/` and `packages/`.
- Provision Supabase schemas: `core`, `docs`, `integration`.
- Define service roles and grants per schema.
- Implement `integration_events` outbox and processed-event ledger (`event_id` uniqueness).
- Add async job status model for document parsing pipeline.
- Standardize API envelope and event contract fields from the spine conventions.

## What is intentionally not fixed yet

- Detailed freemium tier boundaries.
- Exact table-by-table RLS SQL policies.
- Final search/vector strategy for chunks.
- Multi-profile family model beyond single-user-first.
