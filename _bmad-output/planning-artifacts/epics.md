---
stepsCompleted:
  - step-01-requirements-extracted
  - step-02-epic-list-approved
  - step-03-stories-generated
  - step-04-final-validation-complete
inputDocuments:
  - "_bmad-output/planning-artifacts/prds/prd-medica-2026-07-04/prd.md"
  - "_bmad-output/planning-artifacts/architecture/architecture-medica-2026-07-04/ARCHITECTURE-SPINE.md"
  - "_bmad-output/planning-artifacts/architecture/architecture-medica-2026-07-04/ARCHITECTURE-EXPLAINER.md"
---

# medica - Epic Breakdown

## Overview

This document provides the complete epic and story breakdown for medica, decomposing the requirements from the PRD, UX Design if it exists, and Architecture requirements into implementable stories.

## Requirements Inventory

### Functional Requirements

FR1: Support user registration and authentication through Telegram Mini App (`FR-001`).
FR2: Allow user to create and edit personal medical profile (`FR-002`).
FR3: Support EN/RU interface localization with language switch (`FR-003`).
FR4: Allow adding medical events with type/date/description/tags (`FR-004`).
FR5: Support structured records for diagnoses, allergies, medications, prescriptions (`FR-005`).
FR6: Allow uploading medical documents (photo/PDF/DOCX/etc.) (`FR-006`).
FR7: Extract structured medical data from uploaded documents and link to source doc (`FR-007`).
FR8: Allow user confirmation/correction of extracted data before saving to history (`FR-008`).
FR9: Allow symptom and wellbeing entries with timestamps (`FR-009`).
FR10: Allow measurements (weight/BP/temp/glucose/etc.) without visit binding (`FR-010`).
FR11: Show full longitudinal timeline of user data (`FR-011`).
FR12: Provide basic trend charts for key measurements (`FR-012`).
FR13: Provide search across medical records and documents (`FR-013`).
FR14: Support export of selected history and documents for doctor handoff (`FR-014`).
FR15: AI assistant forms responses using accumulated personal medical context (`FR-015`).
FR16: AI assistant is restricted to informational guidance (no diagnosis/dosing/treatment instructions) (`FR-016`).
FR17: AI assistant triggers urgent-care recommendation in red-flag scenarios (`FR-017`).
FR18: AI responses reference relevant user records/documents when used in reasoning (`FR-018`).
FR19: Support freemium segmentation of capabilities in v1 (`FR-019`).
FR20: Show current plan status and available limits/capabilities to user (`FR-020`).

### NonFunctional Requirements

NFR1: Security and privacy controls for PHI (encrypted transport, access controls, sensitive-log masking) (`NFR-001`).
NFR2: Data integrity and recovery policy so records/documents are not lost in normal failures (`NFR-002`).
NFR3: AI safety guardrails for prohibited medical advice and red-flag escalation (`NFR-003`).
NFR4: Mobile-first usability in Telegram with minimal steps for key data/document entry (`NFR-004`).
NFR5: Retrieval performance sufficient for finding needed context in under one minute (`NFR-005`).
NFR6: Internationalization consistency for EN and RU flows/content (`NFR-006`).

### Additional Requirements

- Architecture paradigm: service-oriented edge architecture in monorepo.
- Repository structure must use `apps/*` services with shared `packages/*` contracts/utilities.
- `apps/backend-api` framework baseline: Hono.
- Public API boundary: `apps/web` and `apps/telegram-bot` integrate only via `apps/backend-api`.
- `apps/docs-service` is internal-only (no public client API surface).
- Data ownership boundary: backend writes core domain data; docs-service writes only docs-domain tables.
- Single Supabase project with schema-per-service boundaries (`core`, `docs`, `integration`).
- Inter-service propagation must use transactional outbox (`integration_events`) -> Cloudflare Queue -> idempotent consumers by `(consumer_name, event_id)`.
- Ordering-sensitive event streams require aggregate key sequencing (`sequence_no`) and DLQ/alert path.
- RLS mandatory for user-facing core data; service-role usage limited to least-privilege server workflows.
- User-serving reads must enforce user-context policy checks (RLS or audited equivalent).
- Document ingestion UX is async-first with canonical state machine:
  `queued -> processing -> parsed -> indexed -> completed`,
  failure terminals: `failed_retriable`, `failed_terminal`.
- Canonical API/event contracts must live in `packages/contracts`, semantic-versioned with compatibility rules.
- Cross-schema reads must use published versioned DB interfaces (views/functions/materialized projections), not raw table coupling.
- Runtime baseline changes across services must be coordinated and compatibility-tested.
- Platform baseline constraints:
  Cloudflare Workers/Pages/Queues + Supabase Postgres/Storage.

### UX Design Requirements

UX contract will be generated in Claude Design and stored in `design/` (project-level design source of truth).
- User preferences include a shared EN/RU locale for the Telegram Mini App and Telegram bot.
- The Mini App supports Light, Dark, System, and a standalone light Sage brand theme across authenticated and public surfaces.
- Theme implementation is blocked until approved Light and Dark semantic palettes are added to `design/Design System.dc.html`; the existing Sage palette remains the source of truth for the brand theme.
- Theme colors and interaction states must meet WCAG 2.1 AA contrast requirements and provide visible keyboard focus.

### FR Coverage Map

FR1: Epic 1 - Account, profile, and app entry
FR2: Epic 1 - Account, profile, and app entry
FR3: Epic 1 - Account, profile, and app entry
FR4: Epic 2 - Core health logging and longitudinal history
FR5: Epic 2 - Core health logging and longitudinal history
FR6: Epic 3 - Document intake and structured extraction
FR7: Epic 3 - Document intake and structured extraction
FR8: Epic 3 - Document intake and structured extraction
FR9: Epic 2 - Core health logging and longitudinal history
FR10: Epic 2 - Core health logging and longitudinal history
FR11: Epic 2 - Core health logging and longitudinal history
FR12: Epic 2 - Core health logging and longitudinal history
FR13: Epic 2 - Core health logging and longitudinal history
FR14: Epic 5 - Export and freemium controls
FR15: Epic 4 - Contextual AI guidance and safety
FR16: Epic 4 - Contextual AI guidance and safety
FR17: Epic 4 - Contextual AI guidance and safety
FR18: Epic 4 - Contextual AI guidance and safety
FR19: Epic 5 - Export and freemium controls
FR20: Epic 5 - Export and freemium controls

## Epic List

### Epic 0: Project Bootstrap and Delivery Foundation
Team has a runnable greenfield baseline with monorepo structure, service scaffolds, and shared contracts package so all following epics can be implemented predictably.
**FRs covered:** Architecture and implementation foundation requirements (non-FR bootstrap)

### Epic 1: Account, Profile, and App Entry
Users can authenticate in Telegram Mini App, set up their personal profile, operate in EN/RU, and choose an accessible color scheme as a stable foundation for the rest of the product.
**FRs covered:** FR1, FR2, FR3 plus UX theme requirements

### Epic 2: Core Health Logging and Longitudinal History
Users can record ongoing medical history (events, diagnoses, medications, symptoms, measurements) and review it through timeline, charts, and search.
**FRs covered:** FR4, FR5, FR9, FR10, FR11, FR12, FR13

### Epic 3: Document Intake and Structured Extraction
Users can upload medical documents, receive asynchronous processing, and confirm extracted data before inclusion in history.
**FRs covered:** FR6, FR7, FR8

### Epic 4: Contextual AI Guidance and Safety
Users receive contextual AI informational guidance based on their history, with explicit safety guardrails and red-flag escalation.
**FRs covered:** FR15, FR16, FR17, FR18

### Epic 5: Export and Freemium Controls
Users can export records/documents for doctor handoff and understand free vs premium capability boundaries in-product.
**FRs covered:** FR14, FR19, FR20

## Epic 0: Project Bootstrap and Delivery Foundation

Team has a runnable greenfield baseline with monorepo structure, service scaffolds, and shared contracts package so all following epics can be implemented predictably.

### Story 0.1: Bootstrap Monorepo and Service Skeletons

As a development team,
I want a baseline monorepo with core service skeletons and shared contracts package,
So that implementation can start consistently across epics without setup ambiguity.

**FR refs:** Foundation (Architecture constraints, non-FR bootstrap)

**Acceptance Criteria:**

**Given** an empty or initial repository state
**When** bootstrap is executed
**Then** monorepo structure exists with `apps/web`, `apps/telegram-bot`, `apps/backend-api`, `apps/docs-service`, and `packages/contracts`
**And** each service has a runnable minimal scaffold and environment template, with `apps/backend-api` initialized on Hono baseline.

**Given** the baseline setup is completed
**When** CI or local verification command runs
**Then** all service skeletons pass baseline build and lint checks
**And** shared contract package is importable by backend-api and docs-service without manual patching.

## Epic 1: Account, Profile, and App Entry

Users can authenticate in Telegram Mini App, set up their personal profile, operate in EN/RU, and choose an accessible color scheme as a stable foundation for the rest of the product.

### Story 1.1: Telegram Authentication Session Bootstrap

As a first-time user,
I want to authenticate via Telegram Mini App entry,
So that I can securely start using my personal health account.

**FR refs:** FR1

**Acceptance Criteria:**

**Given** a user opens the Telegram Mini App for the first time
**When** app bootstrap and auth handshake complete successfully
**Then** a user-scoped session is created and linked to Telegram identity
**And** unauthorized requests are rejected with a consistent API error envelope.

**Given** auth handshake fails or payload is invalid
**When** user tries to continue
**Then** access to protected endpoints is denied
**And** user receives a safe, non-sensitive error state with retry action.

### Story 1.2: Create and Edit Personal Medical Profile

As an authenticated user,
I want to create and update my personal medical profile,
So that my records and future recommendations are grounded in my own context.

**FR refs:** FR2

**Acceptance Criteria:**

**Given** an authenticated user without profile
**When** required profile fields are submitted
**Then** profile is created and persisted under that user scope only
**And** profile becomes available for subsequent health-record flows.

**Given** an authenticated user with existing profile
**When** user edits allowed profile fields
**Then** updates are saved with audit-safe timestamps
**And** invalid field formats are rejected with field-level validation feedback.

### Story 1.3: EN/RU Localization and Language Switching

As a user,
I want the Mini App and Telegram bot to use my preferred language,
So that all user-facing text and locale-sensitive information are consistent in every supported interaction.

**FR refs:** FR3

**Acceptance Criteria:**

**Given** a user opens the Mini App before profile preferences are available
**When** the application determines the initial locale
**Then** it uses the supported Telegram locale when available and otherwise falls back to Russian
**And** a saved profile preference replaces that provisional locale after the profile loads.

**Given** a user selects Russian or English in profile settings
**When** the selection changes
**Then** all existing user-facing Mini App text switches without requiring an application restart
**And** dates, times, numbers, units, and plural forms are formatted for the selected locale.

**Given** a locale change is applied
**When** the profile update is pending or temporarily fails
**Then** the selected locale remains active and is stored locally
**And** synchronization with the profile is retried without blocking the user.

**Given** the user interacts with the Telegram bot
**When** the bot creates a user-facing message
**Then** it uses the same locale preference stored in the user's profile
**And** Russian is used as the deterministic fallback when no supported preference is available.

**Given** a translation key is missing in selected language
**When** that UI node renders
**Then** the Russian fallback is rendered without exposing a raw key or breaking the flow
**And** the missing-key event is logged without PHI for the localization backlog.

**Given** localization infrastructure is established
**When** existing or new Mini App and bot user-facing text is added
**Then** text is sourced from the shared localization contract/catalog rather than embedded directly in presentation or handler code
**And** automated checks cover locale resolution, fallback behavior, formatting, and preference persistence.

### Story 1.4: Accessible Theme Selection and Persistence

As a user,
I want to choose how the Mini App looks,
So that its color scheme matches my environment and visual preference.

**FR refs:** UX theme requirements (non-FR)

**Dependency:** Approved Light and Dark semantic palettes must be added to `design/Design System.dc.html` before implementation starts. The existing Sage palette defines the standalone light brand theme.

**Acceptance Criteria:**

**Given** the approved theme palettes are available
**When** theme infrastructure is implemented
**Then** the complete Mini App, including public and authenticated surfaces, uses semantic design tokens
**And** no component depends directly on palette-specific color values.

**Given** a user opens theme settings
**When** available choices are displayed
**Then** the user can choose Light, Dark, System, or Sage
**And** Sage is rendered as the standalone light brand theme defined by the Design System.

**Given** System theme is selected
**When** the Telegram host theme is read or changes while the Mini App is running
**Then** the effective theme follows Telegram's current Light or Dark appearance without restart
**And** the explicit Light, Dark, and Sage choices are not overridden by host changes.

**Given** a user changes the theme in profile settings
**When** the new theme is selected
**Then** it is applied immediately and persisted locally while the profile update runs in the background
**And** a temporary profile failure does not revert the visible theme and synchronization is retried.

**Given** a returning user has a saved theme preference
**When** the Mini App starts
**Then** the locally available preference is applied before profile loading to avoid a visible incorrect-theme flash
**And** the profile preference becomes authoritative after successful loading.

**Given** any supported theme is active
**When** common controls, text, status colors, overlays, and focus states are rendered
**Then** text and interactive-state contrast meet WCAG 2.1 AA
**And** keyboard focus remains clearly visible without relying on color alone.

**Given** theme infrastructure and the four choices are complete
**When** automated checks run
**Then** they cover theme resolution, Telegram host changes, local/profile persistence, and fallback behavior
**And** visual regression coverage includes representative public and authenticated screens in every effective palette.

## Epic 2: Core Health Logging and Longitudinal History

Users can record ongoing medical history (events, diagnoses, medications, symptoms, measurements) and review it through timeline, charts, and search.

### Story 2.1: Add Structured Medical Events

As an authenticated user,
I want to add medical events with core metadata,
So that my clinical timeline becomes complete and chronological.

**FR refs:** FR4

**Acceptance Criteria:**

**Given** an authenticated user
**When** user creates an event with required fields (type/date/description)
**Then** event is stored under user scope and appears in timeline in chronological order
**And** invalid or empty required fields are rejected with clear validation feedback.

**Given** user adds optional tags
**When** save succeeds
**Then** tags are persisted and available for filtering and search contexts
**And** event ownership is constrained to that user context.

### Story 2.2: Add Diagnoses, Allergies, Medications, Prescriptions

As an authenticated user,
I want to track diagnosis and treatment entities in structured form,
So that my longitudinal history is medically useful over time.

**FR refs:** FR5

**Acceptance Criteria:**

**Given** an authenticated user
**When** user adds diagnosis, allergy, medication, or prescription entries
**Then** each entry is persisted as a structured record linked to user profile
**And** records are retrievable for timeline and AI context use.

**Given** duplicate or conflicting entry attempts
**When** user submits a new record
**Then** system applies deterministic duplicate and conflict handling rules
**And** user sees clear resolution feedback (accepted, merged, or rejected).

### Story 2.3: Daily Symptoms and Measurement Logging

As an authenticated user,
I want to quickly log symptoms and measurements without creating a doctor visit,
So that I can maintain daily health continuity.

**FR refs:** FR9, FR10

**Acceptance Criteria:**

**Given** an authenticated user
**When** user logs a symptom or wellbeing entry with timestamp
**Then** entry is stored and reflected in timeline as observation-type data
**And** entry supports later filtering and trend analysis.

**Given** user submits measurement values (for example BP, temperature, glucose, weight)
**When** value format and unit are valid
**Then** measurement is persisted in normalized structure with timestamp
**And** invalid unit or value combinations are rejected with guidance.

### Story 2.4: Timeline and Search Retrieval

As an authenticated user,
I want to browse and search my complete medical history,
So that I can find relevant records quickly before appointments.

**FR refs:** FR11, FR13

**Acceptance Criteria:**

**Given** user has mixed historical data
**When** user opens timeline
**Then** events, observations, and structured records are shown in a consistent chronological view
**And** user can paginate or scroll without losing sort consistency.

**Given** user runs search by text, filter, or date range
**When** query executes
**Then** relevant records and documents are returned with stable ranking and filter behavior
**And** response performance supports target retrieval flow in practical user tasks.

### Story 2.5: Basic Trends and Charts for Key Measurements

As an authenticated user,
I want to view basic trends of key measurements over time,
So that I can see health dynamics and prepare for doctor conversations.

**FR refs:** FR12

**Acceptance Criteria:**

**Given** user has time-series measurements
**When** user opens chart view for a selected metric
**Then** chart renders correct chronological points for selected time window
**And** missing data periods are handled without corrupting trend interpretation.

**Given** user switches metric or period
**When** new selection is applied
**Then** chart updates with consistent scale and label conventions
**And** data shown remains strictly user-scoped.

## Epic 3: Document Intake and Structured Extraction

Users can upload medical documents, receive asynchronous processing, and confirm extracted data before inclusion in history.

### Story 3.1: Document Upload and Async Job Creation

As an authenticated user,
I want to upload a medical document and get immediate acknowledgement,
So that I can continue using the app while processing runs in background.

**FR refs:** FR6

**Acceptance Criteria:**

**Given** an authenticated user
**When** user uploads a supported document format
**Then** file is accepted and stored with user ownership
**And** an async processing job is created with initial `queued` state.

**Given** unsupported type or corrupted upload
**When** upload request is submitted
**Then** upload is rejected with actionable error feedback
**And** no orphan processing job is created.

### Story 3.2: Async Parsing Pipeline with Canonical Job States

As a user waiting on document processing,
I want processing to progress through visible, stable states,
So that I understand current status and next expected outcome.

**FR refs:** FR7

**Acceptance Criteria:**

**Given** a queued processing job
**When** pipeline executes normally
**Then** job transitions follow canonical sequence `queued -> processing -> parsed -> indexed -> completed`
**And** each transition is persisted and observable to user-facing status endpoints.

**Given** processing fails
**When** error is retriable or terminal
**Then** state is set to `failed_retriable` or `failed_terminal` deterministically
**And** failure reason is recorded without leaking sensitive internals.

### Story 3.3: Extracted Data Review and User Confirmation

As an authenticated user,
I want to review and correct extracted medical fields,
So that only trusted data is added to my longitudinal history.

**FR refs:** FR8

**Acceptance Criteria:**

**Given** parsing produced extracted structured fields
**When** user opens extraction review
**Then** system shows extracted values linked to source document context
**And** user can confirm, edit, or reject specific extracted items.

**Given** user submits confirmation changes
**When** confirmation is accepted
**Then** approved fields are persisted to user history
**And** rejected fields are excluded from core history write path.

## Epic 4: Contextual AI Guidance and Safety

Users receive contextual AI informational guidance based on their history, with explicit safety guardrails and red-flag escalation.

### Story 4.1: Context Assembly for AI Responses

As a user asking a health question,
I want the assistant to use my relevant history,
So that the response is personalized to my data.

**FR refs:** FR15

**Acceptance Criteria:**

**Given** authenticated user asks AI a question
**When** AI request is processed
**Then** context assembly includes relevant timeline, measurements, and document-derived records
**And** context selection is user-scoped and traceable for audit/debug.

**Given** insufficient historical data
**When** AI request is processed
**Then** assistant responds with bounded guidance and explicit uncertainty
**And** it does not fabricate unavailable history.

### Story 4.2: Informational-Only Guardrail Enforcement

As a product owner,
I want AI outputs constrained to informational guidance,
So that the assistant does not act as diagnosis or prescribing authority.

**FR refs:** FR16

**Acceptance Criteria:**

**Given** an AI response candidate includes diagnosis, dosing, or treatment directive
**When** safety policy evaluation runs
**Then** prohibited content is blocked or transformed to policy-compliant wording
**And** policy action is logged with decision metadata.

**Given** normal informational query
**When** response is generated
**Then** output remains useful and contextual
**And** includes non-clinical safety framing where appropriate.

### Story 4.3: Red-Flag Detection and Urgent Escalation Messaging

As a user in a potentially dangerous scenario,
I want the assistant to prioritize urgent-care guidance,
So that I am directed to seek immediate help when needed.

**FR refs:** FR17

**Acceptance Criteria:**

**Given** user query or context matches configured red-flag patterns
**When** response pipeline evaluates safety rules
**Then** urgent-care escalation response is returned with highest priority
**And** standard informational answer is suppressed or subordinated.

**Given** red-flag is not triggered
**When** safety evaluation completes
**Then** normal informational guidance flow proceeds
**And** no false urgent escalation banner is displayed.

### Story 4.4: Evidence-Linked AI Answers

As a user,
I want AI answers to reference the records they used,
So that I can trust and verify what the assistant is basing recommendations on.

**FR refs:** FR18

**Acceptance Criteria:**

**Given** assistant uses specific user records in reasoning
**When** final answer is rendered
**Then** response includes references to relevant events, measurements, or documents
**And** references are resolvable to user-visible history items.

**Given** no specific records are used
**When** answer is rendered
**Then** response states that no direct record evidence was applied
**And** avoids fake or broken citations.

## Epic 5: Export and Freemium Controls

Users can export records and documents for doctor handoff and understand free versus premium capability boundaries in-product.

### Story 5.1: Export Medical History and Documents

As an authenticated user,
I want to export selected health history and documents,
So that I can share them before or during a doctor visit.

**FR refs:** FR14

**Acceptance Criteria:**

**Given** user selects date range and data scope for export
**When** export is requested
**Then** system generates export artifact containing selected records and linked documents
**And** export is available for secure download in a user-scoped flow.

**Given** export request exceeds limits or fails
**When** processing ends
**Then** user receives clear failure reason and retry guidance
**And** partial or corrupted export artifacts are not exposed.

### Story 5.2: Freemium Entitlement and Capability Gating

As a user on a specific plan tier,
I want features and limits to be enforced consistently,
So that plan behavior is predictable and understandable.

**FR refs:** FR19

**Acceptance Criteria:**

**Given** user attempts premium-gated action on free plan
**When** entitlement check runs
**Then** action is blocked with explicit upgrade-oriented message
**And** no hidden partial mutation occurs.

**Given** user is entitled for requested capability
**When** entitlement check passes
**Then** action proceeds normally
**And** gating decision is logged for observability.

### Story 5.3: In-App Plan Status and Limit Visibility

As a user,
I want to see my current plan and remaining limits,
So that I can understand what I can do without trial-and-error.

**FR refs:** FR20

**Acceptance Criteria:**

**Given** authenticated user opens plan section
**When** plan metadata is loaded
**Then** app shows current plan, key capabilities, and relevant usage limits
**And** values reflect current entitlement source of truth.

**Given** limits are near or at threshold
**When** user approaches constrained action
**Then** app shows proactive limit messaging
**And** preserves a clear path to continue (upgrade or alternative allowed flow).
