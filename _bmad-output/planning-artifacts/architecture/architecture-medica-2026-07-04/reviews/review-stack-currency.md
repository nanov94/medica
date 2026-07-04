# Review: Stack Currency & Reality Check

Date: 2026-07-04
Reviewer lens: verify that committed architecture decisions are web-researched or reality-checked, and that named technologies/versions are current and fit.
Target: `ARCHITECTURE-SPINE.md`

## Verdict

**needs-fix**

The spine is directionally strong and mostly aligned with current platform behavior, but it does not yet satisfy the "every committed decision was researched/reality-checked" bar in an auditable way. Several committed entries are not reproducible as written, and one version-related convention is technically underspecified for the declared DB line.

## What Was Reality-Checked

- React `19.2.7` is current as of this review window (GitHub releases + npm).
- Cloudflare Workers `compatibility_date` as a baseline control is valid and recommended by Cloudflare docs.
- Cloudflare Queues delivery model is at-least-once; idempotent consumer design is the correct fit for AD-4.
- Supabase + RLS as mandatory boundary for exposed user-facing data is consistent with Supabase docs.
- Supabase Postgres `17.x` line is in active support and is a valid target line for 2026.

## Findings

1) **No per-decision evidence trail for committed ADs (auditability gap).**
- AD-1..AD-6 are marked `[ADOPTED]`, but there are no linked references (RFC/docs/benchmarks/incident learnings) per decision.
- Under this lens, that fails the requirement to prove that each committed decision was researched or reality-checked.
- Fix: add a short "Evidence" block under each AD with 1-3 concrete links/sources and "last verified" date.

2) **Non-reproducible "current platform" version labels in Stack table.**
- Entries like:
  - `Cloudflare Pages | current platform as of 2026-07`
  - `Supabase Storage API | managed current platform release`
  - `Cloudflare Queues | managed current platform release`
  are not stable anchors and cannot be independently re-verified later.
- Fix: replace with auditable anchors (doc page + last-verified date, feature baseline, or explicit compatibility/runtime contract).

3) **`UUIDv7 where possible` is underspecified for declared `Supabase Postgres 17.x`.**
- Native `uuidv7()` is introduced in PostgreSQL 18; on Postgres 17 this requires app-side generation or custom SQL/extension path.
- Current wording implies availability without declaring mechanism, creating implementation drift risk.
- Fix: amend convention to: "UUIDv7 where available; on PG17 use app-generated UUIDv7 or approved DB helper function; fallback UUIDv4 if not provisioned."

4) **Supabase Postgres 17 fit is valid but extension compatibility caveat is missing.**
- Supabase 17 is current/fit, but extension set differs from older lines (notably some PG15-era extensions are absent on PG17).
- This matters for deferred search/indexing choices and potential future assumptions.
- Fix: add a stack footnote: "PG17 extension availability must be checked before selecting search/vector strategy."

## Decision-Level Outcome (Currency/Fit)

- AD-1 Centralized external API surface: **PASS (fit)**
- AD-2 Service-owned writes: **PASS (fit)**
- AD-3 Single Supabase + schema boundaries: **PASS with caveat** (needs explicit guardrails/evidence references)
- AD-4 Outbox -> Queue -> Idempotent apply: **PASS (strong fit)** with Cloudflare at-least-once model
- AD-5 RLS + service role isolation: **PASS (strong fit)** if enforced by policy automation/tests
- AD-6 Async-first ingestion UX: **PASS (fit)**

## Required Fixes Before "Pass"

- Add auditable evidence references for each adopted AD.
- Replace moving "current platform release" labels with reproducible baselines.
- Clarify UUID strategy for PG17 reality (non-native UUIDv7 generation path).
- Add PG17 extension-availability caveat near deferred search/indexing decision.

## Suggested Re-check Cadence

- Monthly: React + Cloudflare platform assumptions.
- Quarterly: Supabase Postgres line and extension matrix relevance.
- On each architecture status change (`draft` -> `approved`): full AD evidence refresh.

