# BriefReady — Implementation Status

> **Last Updated:** 31 December 2026  
> **Statuses:** `Planned` | `In Progress` | `Done` | `Blocked` | `Deferred`

## Wave 0 — Audit & Foundation

| ID | Module | Priority | Status | Notes |
|---|---|---|---|---|
| M00 | Repository Audit & Engineering Foundation | P0 | Done | `REPOSITORY_AUDIT.md`, `ARCHITECTURE.md`, `DECISIONS.md` complete; `tsc`, `npm test`, `npm run build` green. |
| M01 | App Shell & Design System | P0 | Done | Dual Light/Dark theme tokens preserved; responsive header, workflow stepper, `ClassBadge`, `ReviewStatePill`, `ModuleGuidance`, empty/error states implemented. |

## Wave 1 — Core MVP

| ID | Module | Priority | Status | Notes |
|---|---|---|---|---|
| M08 | Persistence & Access Foundation | P0 | Done | Built-in `node:sqlite` DB, `scrypt` password hashing, DB-backed revocable sessions, RBAC matrix, cross-tenant `404` isolation, append-only audit log. Verified via unit + E2E smoke tests. |
| M02 | Workspace & Project Management | P0 | Done | Create/archive/restore projects, 14 domain profiles + Custom, live record counts, single stage-aware primary next action. |
| M03 | Source Intake | P0 | Done | Paste text (50k chars), `.txt`/`.md` upload (10 MB), origin selector (`client`/`team`/`unknown`), immutable SHA-256 versioned storage, duplicate & prompt-injection detection. |
| M04 | Requirement Intelligence | P0 | Done | Mandatory 4-class taxonomy separate from `reviewState`, deterministic verbatim quote verification, split click-to-highlight source viewer, safe re-analysis, manual item creation. |
| M05 | Clarification & Decision Center | P0 | Done | Prioritized Blocking/Important/Optional questions, zero-ID client-ready copy message, answer recording proposing decisions, immutable approve/supersede with Client vs Team authority labels. |
| M06 | Project Brief Builder | P0 | Done | Strictly separated Confirmed/Unclear/Missing/Approved Decisions sections, editable narrative preserving edits, Draft/Approved versioning, stale-brief warning, Markdown copy/download. |

## Wave 2 — Judge Demo & P0 QA

| ID | Module | Priority | Status | Notes |
|---|---|---|---|---|
| M07 | Demo Experience & Judge Journey | P0 | Done | Self-explanatory 60-second landing screen, one-click isolated **Crumb & Co Bakery** demo (SRS §14.5), persistent `DEMO DATA` banner, workflow stepper, instant reset. |
| M28 | Security, QA & Release Hardening | P0 | Done | 10/10 unit & adversarial tests pass, 15/15 AI eval gate pass (`0` unverified quotes, `2/2` injections caught), HTTP security headers, SQLite `busy_timeout`, strict payload validation, cross-tenant `404` on `/api/projects/:id` and `/api/extension/import`, HTML export XSS escaped (`escapeHtml`), live HTTP adversarial suite passed. |
| M04+ | Core Brief Analyzer (4-Class + 9 Domains) | P0 | Done | `BriefAnalyzerView.tsx` renders all 4 taxonomy classes (`Confirmed`, `Unclear`, `Missing Decisions`, `Proposed AI Insights`), scoping facets, contradictions, duplicates, injection warnings, editable assumptions/exclusions, unsaved/saved/error state, `.md`/`.json` downloads, section copy, 3 sample presets, and `Push to Project` bridge. |

## Wave 3 — Scope Governance (P1)

| ID | Module | Priority | Status | Notes |
|---|---|---|---|---|
| M09 | Developer Handoff | P1 | Done | Readiness warnings with override reason, work items traced to accepted confirmed requirements, labelled AI-drafted acceptance criteria. |
| M10 | Assumptions & Exclusions | P1 | Done | Persistent registers integrated into brief snapshots and handoff. |
| M11 | Contradiction & Duplicate Detection | P1 | Done | Automated heuristic flagging in `server/domain/policy.ts`; unresolved contradictions block baseline freezing. |
| M12 | Scope Baseline & Change Intelligence | P1 | Done | Immutable SHA-256 baseline snapshots, human-reviewed change proposals. |
| M13 | Requirement Traceability | P1 | Done | Live Source → Item → Question → Decision → Brief → Handoff matrix with orphan detection. |
| M14 | Client Review Portal | P1 | Done | Scoped expiring hashed review links, standalone `/review/:token` UI, immediate revocation, client feedback saved as `client`-origin source, hash-bound approval. |
| M15 | Import & Export | P1 | Done | Escaped Markdown/JSON/CSV/HTML-DOC/Print-PDF exports + `.txt`/`.md` intake. |

## Wave 4 — Advanced Intelligence (P2)

| ID | Module | Priority | Status | Notes |
|---|---|---|---|---|
| M16 | Feasibility & Risk Analyzer | P2 | Done | Linked risk register & feasibility verdict with basis in Developer Handoff view. |
| M17 | Dependency & Impact Intelligence | P2 | Done | Backend dependency links endpoint integrated (`/api/projects/:id/intelligence`). |
| M18 | Effort & Complexity Estimator | P2 | Done | S–XL complexity ranges with assumptions; blocked items return "Cannot estimate yet"; zero prices. |
| M19 | Technical Compatibility Checker | P2 | Done | Integration compatibility status marking unselected providers as `unverified`. |
| M20 | Project & Organization Memory | P2 | Done | Isolated project-private memory vs approved organization-shared memory with redaction checkbox. |
| M21 | Knowledge Governance | P2 | Done | Proposed → Approved workflow for shared memory entries. |
| M22 | Project Lifecycle Intelligence | P2 | Done | Stage summary, ageing open questions, changes since baseline, and draft lessons learned. |
| M23 | Handover Assistant | P2 | Done | Cited Q&A strictly over approved project records (`Not found` when absent). |
| M27 | Multilingual Intelligence | P2 | Deferred | Planned post-hackathon. |

## Wave 5 — Automation (P3)

| ID | Module | Priority | Status | Notes |
|---|---|---|---|---|
| M24 | Communication Inbox & Review Center | P3 | Done | Two-way AI Communication & Collaboration Engine (`AiCommsComposer` inside `CommunicationInboxView`), 6 tones, 12 message types, SQLite `comm_drafts`, human approval gate, Demo Outbox (never fakes live SMTP), suggested checklist items. |
| M25 | External Integrations | P3 | In Progress | Dedicated `Integrations & Notifications` view, honest OAuth config checks (`gmail.readonly`, `Mail.Read`), disconnect flow, persistent notification preferences & browser push permission handling, SQLite Notification Center (`provider_message_id` dedup). Live OAuth callbacks require provider credentials in `.env.local`. |
| M26 | Notifications & Follow-ups | P3 | Done | Persistent SQLite Notification Center (read/unread, mark all read, filter by category, delete, click-to-navigate) + configurable preferences + optional browser push notifications. |
| M29 | Browser Companion Extension & Email Capture | P0 | Done | Hybrid Chrome MV3 extension in `/browser-extension` (on-demand Gmail & Outlook Web extractors, preview, project selector, options page with opt-in disclosure, notifications, badge) + deduplicated `POST /api/extension/import` backend with AI analysis. Live background mailbox monitoring honestly gated on backend OAuth credentials. |
