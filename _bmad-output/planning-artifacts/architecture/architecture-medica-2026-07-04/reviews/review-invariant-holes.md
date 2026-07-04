# Adversarial Review — Invariant Holes (Architecture Spine)

- **Artifact:** `ARCHITECTURE-SPINE.md`
- **Lens:** find places where two units can obey existing ADs and still integrate incompatibly
- **Reviewer stance:** adversarial / compatibility-first
- **Verdict:** **needs-fix**

## Executive Risk

Current ADs define ownership and high-level flow well, but leave multiple protocol-level contracts underspecified (event compatibility, state machines, cross-schema read contracts, runtime baseline). This allows teams to be "locally compliant" while still failing at integration.

## Findings

1. **Event contract authority is ambiguous (AD-4 + conventions).**
   - **Hole:** Events mention `payload_version`, but no authoritative compatibility policy is defined (who owns schema, when breaking changes are legal, how consumers opt in).
   - **How both teams can comply but break:** `docs-service` bumps payload shape and increments `payload_version`; `backend-api` still accepts queue messages and remains AD-4 compliant, but silently mis-parses payload.
   - **Fix (new AD):** **AD-7 — Contract Governance and Compatibility**
     - All external API and integration event schemas are canonical in `packages/contracts`.
     - Every event contract uses semantic versioning with explicit backward-compatibility rules.
     - Producers must dual-publish for one deprecation window for breaking changes.
     - Consumers must reject unknown major versions and route to DLQ with telemetry.

2. **Queue ordering assumptions are undefined (AD-4).**
   - **Hole:** AD-4 mandates outbox->queue->idempotent apply but does not define ordering guarantees/requirements by aggregate (`patient_id`, `document_id`).
   - **How both teams can comply but break:** producer emits `document_uploaded` then `document_parsed`; consumer processes out-of-order and applies invalid transition.
   - **Fix (tighten AD-4):**
     - Define canonical partition/ordering key per event type.
     - Consumers must be order-tolerant unless event type explicitly declares strict ordering.
     - For strict-order streams, enforce per-key sequencing with monotonic `sequence_no`.

3. **Idempotency key lifecycle is incomplete (AD-4).**
   - **Hole:** "consume idempotently by `event_id`" exists, but uniqueness scope and dedupe-retention horizon are not fixed.
   - **How both teams can comply but break:** producer generates non-global IDs; consumer dedupe table expires too early; replay after retention window causes duplicate core writes.
   - **Fix (tighten AD-4):**
     - `event_id` must be globally unique UUIDv7.
     - Processed-event retention >= maximum replay window (explicit duration in architecture).
     - Idempotency key is `(consumer_name, event_id)` with unique index.

4. **Async ingestion state machine is not canonicalized (AD-6).**
   - **Hole:** AD-6 says status is job-state-based, but valid states/transitions/terminal semantics are unspecified.
   - **How both teams can comply but break:** UI expects `processing|done|failed`; docs-service emits `queued|parsing|indexed|error`; both claim AD-6 compliance.
   - **Fix (new AD):** **AD-8 — Canonical Job State Model**
     - Define finite state machine (states, allowed transitions, terminal states).
     - Define user-visible status mapping table and SLA timers.
     - Any new state requires contract version bump and client fallback behavior.

5. **Cross-domain projection contract is underdefined (AD-4 + AD-5).**
   - **Hole:** "cross-domain propagation from docs to core timeline" is specified architecturally, but projection schema/rules are not fixed.
   - **How both teams can comply but break:** docs emits clinically valid extraction fields; backend applies stricter validation and drops records without compensating event, causing divergent truth.
   - **Fix (tighten AD-4/AD-5):**
     - Define explicit projection contract: required fields, validation policy, and failure semantics.
     - Failed projection must emit deterministic rejection event + retry policy + operator visibility.

6. **RLS boundary can be bypassed accidentally in user-serving paths (AD-5).**
   - **Hole:** AD-5 allows service-role operations but does not explicitly forbid returning service-role-fetched data directly to user-facing responses.
   - **How both teams can comply but break:** backend uses service role for convenience on read path and returns data not constrained by per-user RLS.
   - **Fix (tighten AD-5):**
     - User-scoped reads must execute with user context (JWT claims) or enforce equivalent predicate checks in one audited gateway layer.
     - Service-role reads are allowed only for internal workflows, never directly user-served without policy re-check.

7. **Schema-per-service read contracts are not stable interfaces (AD-3).**
   - **Hole:** AD-3 mentions "required read paths" but not the allowed mechanism for cross-schema reads.
   - **How both teams can comply but break:** backend reads docs tables directly; docs-service changes internal column semantics without breaking its own ADs; backend silently regresses.
   - **Fix (new AD):** **AD-9 — Cross-Schema Access via Published Interfaces**
     - Cross-service reads must go through versioned DB interfaces (views/functions/materialized projections), not raw table coupling.
     - Internal table schema may change freely; published interface follows compatibility policy.

8. **API envelope standard is too loose for interoperability (consistency conventions).**
   - **Hole:** `{ data, error, meta }` shape exists, but required `meta` fields and error taxonomy are not fixed.
   - **How both teams can comply but break:** web expects `error.code`; bot integration receives `error.message` only; both still satisfy envelope.
   - **Fix (tightening rule):**
     - Mandate `error = { code, message, details? }` with centrally registered codes.
     - Mandate `meta = { request_id, timestamp, version }`.
     - Require OpenAPI/contract tests to enforce response schemas.

9. **ID policy "UUIDv7 where possible" invites mixed-key incompatibility (conventions).**
   - **Hole:** "where possible" creates local discretion without a registry of exceptions.
   - **How both teams can comply but break:** one service emits ULID/string IDs while another assumes UUID parsing/ordering.
   - **Fix (tightening rule):**
     - Default: UUIDv7 mandatory for all new entities.
     - Exceptions must be enumerated in an "ID policy table" with rationale and conversion guarantees.

10. **Runtime baseline is not pinned per service unit (stack).**
    - **Hole:** Cloudflare runtime is listed as baseline, but no invariant enforces synchronized compatibility_date/pinned behavior across workers.
    - **How both teams can comply but break:** one worker updates compatibility date and JSON/runtime semantics differ, breaking shared contract behavior.
    - **Fix (new AD):** **AD-10 — Runtime Baseline Lockstep**
      - All deployable units sharing contracts must pin approved runtime baseline(s).
      - Runtime baseline changes are coordinated releases with compatibility tests across `web`, `telegram-bot`, `backend-api`, `docs-service`.

## Tightening Pack (Proposed AD Additions/Updates)

- **Add AD-7:** Contract governance + semantic version compatibility for APIs/events.
- **Add AD-8:** Canonical async job state machine and client mapping.
- **Add AD-9:** Cross-schema reads only via published versioned DB interfaces.
- **Add AD-10:** Runtime compatibility baseline lockstep across services.
- **Update AD-4:** ordering keys, sequencing rules, idempotency retention and DLQ policy.
- **Update AD-5:** explicit prohibition of direct user-serving via service-role reads without policy-equivalent checks.

## Decision

**needs-fix** before downstream implementation, otherwise independent teams can remain AD-compliant and still produce incompatible integrations.
