# Epic 1 Context: Account, Profile, and App Entry
<!-- compiled-context -->

## Goal

Establish the secure, user-scoped entry foundation for Medica: users authenticate through the Telegram Mini App, create and maintain a personal medical profile, use the Mini App and bot consistently in English or Russian, and select an accessible visual theme. This epic is single-user-first and must leave authentication, preferences, and profile context ready for later health-record flows.

## Stories

### 1.1 Telegram Authentication Session Bootstrap

- Validate the Telegram Mini App entry handshake and link a user-scoped session to the Telegram identity.
- Reject invalid handshakes and unauthorized protected requests through the canonical API error shape.
- Present failures as safe, non-sensitive states with a retry action.

### 1.2 Create and Edit Personal Medical Profile

- Create a profile under the authenticated user's scope and expose it to subsequent health-record flows.
- Permit updates only to allowed fields, retain audit-safe timestamps, and return field-level feedback for invalid formats.
- Required profile fields and field-level policy are not defined in the planning artifacts and must be specified in the story before implementation.

### 1.3 EN/RU Localization and Language Switching

- Resolve the initial locale from supported Telegram locale data; fall back deterministically to Russian.
- Treat the saved profile preference as authoritative after profile load.
- Apply language changes immediately without restart; format dates, times, numbers, units, and plurals for the active locale.
- Keep a locally selected locale active during profile-sync failure and retry synchronization without blocking the user.
- Use the same profile locale for Mini App and bot. Missing translations fall back to Russian without exposing raw keys; missing-key logs must contain no PHI.
- Source all user-facing text from a shared localization contract/catalog and test resolution, fallback, formatting, and persistence.

### 1.4 Accessible Theme Selection and Persistence

- Offer Light, Dark, System, and Sage; Sage is the standalone light brand theme.
- System follows live Telegram host Light/Dark changes, while explicit choices are never overridden.
- Apply changes immediately, persist locally while profile synchronization runs, and avoid startup theme flash by applying local preference before profile load.
- After successful profile loading, the profile preference becomes authoritative.
- Implement all public and authenticated surfaces with semantic tokens. Meet WCAG 2.1 AA contrast, preserve visible keyboard focus, and never communicate state through color alone.

## Requirements & Constraints

- Epic coverage is FR-001 authentication, FR-002 personal medical profile, FR-003 EN/RU localization, plus theme requirements.
- The experience is Telegram Mini App, mobile-first. Authentication and first-run profile setup should lead to an empty timeline with guided next actions; the first useful action target is under 60 seconds.
- All user-visible data and mutations must remain user-scoped. Protect PHI with encrypted transport, access controls, least-privilege server workflows, and sensitive-log masking.
- Errors must be actionable and non-technical, with no internal identifiers, stack traces, or sensitive details.
- Critical paths require EN/RU parity. Forms require explicit labels, visible validation, and distinct pristine, dirty, validating, submitting, success, field-error, and submission-error states.
- Multi-profile/family support, formal medical certification, and integrations outside the Telegram-first v1 are out of scope.

## Technical Decisions

- `backend-api` is the only public API boundary for both the Mini App and Telegram bot; clients do not access persistence or internal services directly.
- Identity/profile capabilities span the web client, bot adapter, and backend API, with profile data owned in the core domain.
- User-facing core data requires RLS or an audited equivalent user-context policy check. Broad service-role reads must never be returned directly to users.
- Canonical API schemas belong in the shared contracts package and are semantically versioned. Responses use the architecture-defined `{ data, error, meta }` envelope.
- IDs default to UUIDv7, timestamps are UTC ISO-8601, mutations are command-style, and retries must be idempotent.
- Exact profile-table RLS policies and exact profile fields are intentionally deferred to implementation stories; the user-isolation invariant is fixed.

## UX & Interaction Patterns

- First-run sequence: open from Telegram, initialize/authenticate, create the required profile, then enter the empty timeline.
- Global states relevant here are Initializing, Authenticated Ready, Empty Data, and Partial Outage/Degraded Feature.
- Locale and theme changes use optimistic local persistence: update the visible experience immediately, synchronize in the background, and do not revert on temporary failure.
- Mobile controls need Telegram-appropriate tap targets and spacing, explicit form feedback, and webview-compatible keyboard and screen-reader semantics.

## Cross-Story Dependencies

- Story 1.1 gates every authenticated profile and preference operation.
- Story 1.2 provides the authoritative profile storage used by Stories 1.3 and 1.4; both preference stories also need local persistence before profile availability.
- Story 1.4 is blocked until approved Light and Dark semantic palettes are added to `design/Design System.dc.html`; the existing Sage palette remains authoritative for Sage.
- Shared contracts established by the project foundation must support the auth envelope, profile preferences, and localization catalog before client and bot behavior can remain consistent.
