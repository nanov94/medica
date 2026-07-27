---
title: "UX Design Specification: Medica v1"
status: draft
created: "2026-07-20"
updated: "2026-07-20"
sources:
  - "_bmad-output/planning-artifacts/architecture/architecture-medica-2026-07-04/ARCHITECTURE-SPINE.md"
  - "_bmad-output/planning-artifacts/architecture/architecture-medica-2026-07-04/ARCHITECTURE-EXPLAINER.md"
  - "_bmad-output/planning-artifacts/prds/prd-medica-2026-07-04/prd.md"
  - "_bmad-output/planning-artifacts/epics.md"
---

# UX Design Specification: Medica v1

## 1) Purpose

This document translates the architecture spine and epic scope into UX-ready requirements for Cloud Design and implementation handoff.  
It defines how users interact with Medica in Telegram Mini App while preserving architecture invariants, service boundaries, safety constraints, and async processing behavior.

## 2) Architecture Constraints That Shape UX

1. **Single public API boundary (AD-1):** client UX (`apps/web`, Telegram Mini App shell) must communicate only via `backend-api`.
2. **Service ownership split (AD-2):** docs ingestion is async and docs-owned; core records are committed by `backend-api`.
3. **Async-first document processing (AD-6 + AD-8):** upload is immediate; extraction progress is shown as job states.
4. **Security and PHI handling (AD-5):** all user-visible data is user-scoped; no cross-user views, no sensitive technical leakage in errors.
5. **Event-driven propagation (AD-4):** eventual consistency is expected; UX must explain "processing" and "pending sync" states clearly.
6. **Contract governance (AD-7):** response and status handling must follow canonical envelope and state naming.

## 3) Product Surfaces (Information Architecture)

### Primary navigation surfaces (mobile-first)

1. **Home / Timeline**
   - Chronological health history feed
   - Quick actions for add event, add symptom, add measurement, upload document
2. **Add Record**
   - Structured forms: event, diagnosis, allergy, medication, prescription
3. **Documents**
   - Upload zone
   - Processing jobs list with canonical state
   - Extracted data review queue
4. **AI Assistant**
   - Contextual Q&A (informational only)
   - Evidence references to timeline/documents
5. **Profile & Settings**
   - Personal profile edit
   - EN/RU language switch
   - Plan status and limits
   - Export requests

### Supporting surfaces

- Search and filters (global medical search)
- Measurement trends/charts
- Safety escalation panel (red-flag guidance)
- Export progress/results

## 4) Personas and Jobs-to-be-Done

### Persona P1: Chronic-care tracker

- Needs continuity over months
- Must retrieve key records under one minute
- Uses trends before doctor visits

### Persona P2: Document-heavy user

- Uploads many lab results and reports
- Needs trust in extraction before committing to history
- Values transparent processing progress

### Persona P3: Anxious symptom checker

- Asks AI contextual questions
- Needs safe and non-diagnostic guidance
- Must receive urgent escalation language when red flags trigger

## 5) Epic-to-UX Mapping

### Epic 1: Account, Profile, App Entry

- Telegram auth handshake
- First-run profile setup
- Language selection and persistence

### Epic 2: Core Logging and History

- Record creation flows
- Timeline consumption flows
- Search and chart interpretation flows

### Epic 3: Document Intake and Extraction

- Upload and immediate acknowledgement
- Background processing visibility
- Extracted data confirm/edit/reject before persistence

### Epic 4: Contextual AI and Safety

- Context-aware assistant responses
- Informational-only constraint messaging
- Red-flag urgent-care escalation
- Evidence links in assistant answers

### Epic 5: Export and Freemium

- Plan visibility and capability limits
- Gated action messaging
- Export request and retrieval flow

## 6) Key User Flows

### Flow F1: First-time setup

1. Open Mini App from Telegram.
2. Complete auth bootstrap.
3. Create profile with required fields.
4. Land on empty-state timeline with guided quick actions.

**UX success criteria:** first useful action available in under 60 seconds.

### Flow F2: Add first health record

1. Tap "Add Record".
2. Select record type.
3. Fill minimal required fields.
4. Save and return to timeline anchored at new entry.

**UX success criteria:** clear validation, no ambiguous required fields.

### Flow F3: Upload document and track processing

1. Open Documents.
2. Upload file and receive immediate "queued" acknowledgement.
3. Observe state transitions: `queued -> processing -> parsed -> indexed -> completed`.
4. On failure, display `failed_retriable` or `failed_terminal` with next action.

**UX success criteria:** no blocking wait screens; status transparency at every stage.

### Flow F4: Review extracted fields

1. Open extraction review task.
2. See extracted values with source context.
3. Confirm, edit, or reject each item.
4. Submit final confirmation to persist approved items to history.

**UX success criteria:** review decisions are explicit and reversible before final submit.

### Flow F5: Ask AI question safely

1. User asks health-context question.
2. Assistant returns informational guidance based on user data.
3. Response includes references to used records/documents.
4. If red flag detected, urgent-care guidance overrides normal response.

**UX success criteria:** no diagnostic/dosing language; traceable evidence references.

### Flow F6: Export for doctor visit

1. Choose date range and export scope.
2. Submit export request.
3. View export status and completion.
4. Download final artifact in secure user-scoped flow.

**UX success criteria:** predictable progress and clear failure recovery.

## 7) State Model Requirements

### Global app states

- Initializing
- Authenticated ready
- Empty data
- Data available
- Partial outage / degraded feature

### Form states

- Pristine
- Dirty
- Validating
- Submitting
- Success
- Field-error and submission-error

### Document job states (canonical)

- `queued`
- `processing`
- `parsed`
- `indexed`
- `completed`
- `failed_retriable`
- `failed_terminal`

### AI response states

- Loading context
- Response ready (informational)
- Policy-adjusted response
- Red-flag escalation
- Temporary unavailable

## 8) Interaction and Content Rules

1. **Error language:** user-safe, non-technical, actionable ("Try again", "Check file format").
2. **PHI-safe messaging:** never expose internal identifiers or stack traces.
3. **Localization parity:** EN/RU content coverage for all critical paths.
4. **Evidence references:** every AI answer using history should link to user-visible records.
5. **Freemium gating:** blocked actions must show what happened, why, and what is available next.

## 9) Accessibility and Usability Floor

1. Tap targets and spacing suitable for Telegram mobile usage.
2. Form labels and validation messages always visible and explicit.
3. Color is never the only carrier of status (pair with icon/text).
4. Loading/progress states visible for all async flows.
5. Keyboard and screen-reader-friendly semantics for core controls (webview-compatible baseline).

## 10) Analytics and UX Signals

Track behavior events needed to evaluate PRD metrics:

- Auth completed
- Profile created
- Record created by type
- Document upload started/completed/failed by state
- Extraction item confirmed/edited/rejected
- AI question asked / policy intervention / red-flag escalation
- Search success under one-minute target
- Export requested/completed/failed
- Entitlement block shown

## 11) Cloud Design Input Package

Use this section as direct input to Cloud Design:

1. **Target platform:** Telegram Mini App, mobile-first.
2. **Core surfaces:** Timeline, Add Record, Documents, AI Assistant, Profile/Plan.
3. **Required flow prototypes:** F1 through F6.
4. **Required state coverage:** global states, form states, document states, AI states.
5. **Safety constraints:** informational-only AI, urgent red-flag override, PHI-safe errors.
6. **Localization:** EN and RU variants for all main screens and critical dialogs.

## 12) Open UX Decisions (Needs Product Input)

1. Which features are free vs premium in v1 UI copy and placement?
2. What exact red-flag phrases trigger escalation messaging at launch?
3. What export format options are exposed in v1 UI?
4. Which timeline default filters are most useful for first session?
5. What level of chart complexity is acceptable in MVP (single metric vs multi-metric)?

## 13) Handoff Checklist for Design and Dev

- [ ] Cloud Design artifacts created for all primary surfaces
- [ ] All key flows F1-F6 represented
- [ ] Canonical document states represented exactly
- [ ] Error and empty states included in each surface
- [ ] EN/RU content variants included
- [ ] AI safety and escalation states represented
- [ ] Freemium gating patterns represented
- [ ] UX copy reviewed for medical safety tone

## 14) Ready Prompt for Claude / Cloud Design

Copy and use the prompt below as-is.  
Attach the listed source files to the same request.

```md
You are a senior product UX designer working on a regulated-adjacent health product.

Task:
Create a complete UX design package for **Medica v1** (Telegram Mini App, mobile-first), using the attached sources as single source of truth.

Primary goal:
Produce a design-ready and dev-ready UX specification that preserves architecture constraints, avoids data duplication, and supports key MVP user outcomes.

## Attached Sources (must be used)

1) `_bmad-output/planning-artifacts/ux-design-spec.md`
2) `design/user-cases.md`
3) `_bmad-output/planning-artifacts/architecture/architecture-medica-2026-07-04/ARCHITECTURE-SPINE.md`
4) `_bmad-output/planning-artifacts/epics.md`

If any source conflicts, resolve with this priority:
1. Architecture invariants from ARCHITECTURE-SPINE
2. UX constraints from ux-design-spec
3. Detailed flows from design/user-cases
4. Story framing from epics

## Critical Constraints (non-negotiable)

- Platform: Telegram Mini App, mobile-first.
- Public client access only via backend-api boundary.
- Document ingestion is async-first with canonical states:
  `queued -> processing -> parsed -> indexed -> completed`
  terminal: `failed_retriable`, `failed_terminal`.
- AI is informational-only (no diagnosis, dosing, treatment instructions).
- Red-flag scenarios must prioritize urgent-care escalation messaging.
- No PHI leaks in UI errors/log-like content.
- EN/RU parity for all critical flows.
- Core architectural principle from user-cases:
  "Appeals" (обращения) and "Categories" are grouping lenses, not separate data stores.
  No entity duplication; relationships are separate from core medical records.

## Scope to cover

Design must include flows and screens for:
- Onboarding/profile creation
- Medical event creation
- Document upload + extraction review
- Home measurements + trends
- Timeline + search
- AI insights and safe assistant interaction
- Export flow
- Appeals workspace (create, operate, close)
- Medications tracking
- Calendar use cases
- Category-based views
- Plan/gating-ready placeholders where needed

## Required Deliverables

Return all outputs in Markdown, with clear sectioning:

1. **IA Map**
   - Main sections and navigation model
   - Cross-links between Timeline / Appeals / Categories / AI

2. **Screen Inventory**
   - List every screen with purpose
   - Mark MVP core vs secondary

3. **Detailed User Flows**
   - Step-by-step for top-priority flows
   - Include decision points and fallback branches

4. **State Matrix**
   - Loading / Empty / Success / Error / Partial-failure states per key screen
   - Include async document state handling

5. **Interaction Contracts**
   - Form behavior, validation feedback, confirmations, destructive actions
   - Error microcopy principles (safe, clear, actionable)

6. **AI Safety UX Contract**
   - Allowed response style
   - Red-flag escalation UI pattern
   - Evidence/citation pattern linking to user records

7. **Data Relationship UX Rules**
   - How one record can appear in timeline + appeal + category without duplication
   - UI indicators for linked entities

8. **Localization & Accessibility Baseline**
   - EN/RU handling rules
   - Accessibility floor for mobile Telegram context

9. **Design System Direction (lightweight)**
   - Component pattern list (cards, timeline items, pills, status chips, upload cards, AI answer blocks)
   - Interaction behavior notes (not visual polish only)

10. **Implementation Handoff**
   - Prioritized build slices (what to build first)
   - Risks/open questions requiring PM decisions

11. **Page-by-Page Blueprint (mandatory)**
   - For each core screen provide:
     - `Page ID` (for example `P01_Onboarding_Welcome`)
     - Goal of the page
     - Entry points (from which pages user arrives)
     - Primary actions (buttons/controls)
     - Secondary actions
     - Exit routes (where user goes next)
     - Required states on this page (loading/empty/error/success)
     - Data dependencies (what data is shown or requested)
     - Validation / guardrails on this page
   - Keep sequence explicit, so it can be used as a production wireflow.

12. **Wireflow Map (mandatory)**
   - Provide a compact transition map in this format:
     `Current Page -> User Action -> Next Page -> System Reaction`
   - Include happy path and at least one fallback path for each major flow.
   - Cover F1-F6 plus Appeals flow (create -> work -> close).

13. **Screen Priority and Build Order**
   - Label each page: `MVP Day-1`, `MVP Next`, or `Post-MVP`.
   - Provide recommended implementation order by dependency.

## Output format (strict)

- First output a short `Navigation v2` summary (tabs/sections).
- Then output `Page-by-Page Blueprint` as a numbered list (P01, P02, P03...).
- Then output `Wireflow Map`.
- Then output remaining sections (state matrix, AI safety, localization, handoff).
- Do not skip page IDs or transitions.

## Output quality bar

- Be concrete and implementation-ready.
- Do not stay high-level; include actionable UX rules.
- Explicitly reference where architecture constraints influenced decisions.
- Highlight assumptions with `[ASSUMPTION]`.
- Highlight unresolved product decisions with `[OPEN_QUESTION]`.
```

## 15) Ready Prompt v3 (RU)

Скопируй этот prompt целиком в Claude/Cloud Design и приложи файлы-источники.

```md
Ты senior UX/Product designer для медицинского digital-продукта (Telegram Mini App, mobile-first).

Задача:
Собери постраничную UX-архитектуру Medica v1 в формате, готовом для дизайна и реализации.
Нужен не общий обзор, а детализированный flow-by-flow сценарий: какой экран, что на нем делает пользователь, куда переходит дальше, что делает система.

## Источники (обязательно использовать)

1) `_bmad-output/planning-artifacts/ux-design-spec.md`
2) `design/user-cases.md`
3) `_bmad-output/planning-artifacts/architecture/architecture-medica-2026-07-04/ARCHITECTURE-SPINE.md`
4) `_bmad-output/planning-artifacts/epics.md`

При конфликте источников используй приоритет:
1. ARCHITECTURE-SPINE (инварианты)
2. ux-design-spec (UX ограничения/рамки)
3. design/user-cases (детализация сценариев)
4. epics (область MVP и порядок поставки)

## Нефиксируемые ограничения (обязательны)

- Платформа: Telegram Mini App, mobile-first.
- Клиент работает только через `backend-api`.
- Обработка документов асинхронная, канонические статусы:
  `queued -> processing -> parsed -> indexed -> completed`
  терминальные: `failed_retriable`, `failed_terminal`.
- AI только informational guidance:
  без диагнозов, дозировок, схем лечения.
- В red-flag сценариях приоритетно показывается urgent-care эскалация.
- Никаких утечек PHI в ошибках и системных сообщениях.
- EN/RU паритет для критических пользовательских путей.
- Архитектурный принцип:
  «Обращения» и «Категории» — это линзы группировки данных, не отдельные хранилища.
  Дублировать медицинские сущности нельзя.

## Что должно быть в результате (строго)

### 1) Navigation v2 (кратко)
- Предложи структуру вкладок/разделов для MVP.
- Покажи как связаны: Главная, Обращения, История, Профиль (и вторичные разделы).

### 2) Page-by-Page Blueprint (обязательно)
Для каждой ключевой страницы выдай:
- `Page ID` (например `P01_Onboarding_Welcome`)
- Название страницы (RU)
- Цель страницы
- Откуда пользователь приходит
- Основные действия
- Вторичные действия
- Куда уходит пользователь дальше
- Какие состояния обязательны (loading/empty/success/error/partial)
- Какие данные нужны странице
- Валидации/ограничения/guardrails

Используй явную нумерацию страниц: `P01, P02, P03...`

### 3) Wireflow Map (обязательно)
В формате:
`Текущая страница -> Действие пользователя -> Следующая страница -> Реакция системы`

Требования:
- покрыть happy path и fallback path;
- обязательно покрыть F1-F6;
- обязательно покрыть поток «Обращение»: создать -> вести -> закрыть.

### 4) State Matrix
- Матрица состояний для ключевых экранов.
- Отдельно явно распиши состояния асинхронной обработки документов.

### 5) AI Safety UX Contract
- Разрешенный стиль ответов AI.
- Паттерн red-flag эскалации.
- Паттерн ссылок на доказательства (какие записи/документы использованы AI).

### 6) Правила связности данных в UX
- Как одна сущность одновременно отображается в Истории, Обращениях и Категориях без дублирования.
- Какие UI-маркеры показывают связи между сущностями.

### 7) Приоритизация экранов и порядок реализации
- Для каждой страницы укажи:
  - `MVP Day-1`
  - `MVP Next`
  - `Post-MVP`
- Дай рекомендованный порядок реализации по зависимостям.

### 8) Open Questions
- Отметь незакрытые продуктовые решения как `[OPEN_QUESTION]`.
- Все допущения помечай как `[ASSUMPTION]`.

## Формат ответа (строгий порядок)
1. Navigation v2
2. Page-by-Page Blueprint
3. Wireflow Map
4. State Matrix
5. AI Safety UX Contract
6. Data Relationship UX Rules
7. Build Order
8. Open Questions

## Критерий качества
- Ответ должен быть конкретным, как задание для продуктового дизайнера и frontend/backend команды.
- Минимизируй абстракции; максимизируй переходы, состояния и правила.
- В каждом разделе явно учитывай архитектурные ограничения.
```
Focus on page-by-page flow depth and transition logic over visual styling.