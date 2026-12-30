# BriefReady — Repository Audit

> **Audit Date:** 29 December 2026  
> **Auditor:** Lead Engineering Orchestrator  
> **Scope:** Full workspace inspection prior to MVP implementation

## 1. Existing Repository Inventory

| Area | Finding |
|---|---|
| **Repository Root** | `d:\HACKTHEFUTURE\BriefReady` (not yet initialized as a Git repository) |
| **Stack** | React 19, TypeScript 7.0.2, Vite 8.3.0, Tailwind CSS v4 (`@tailwindcss/vite`), Express 4.21.2 (`server.ts` / `tsx`), Framer Motion 15, Lucide React |
| **Package Manager** | `bun.lock` present; Node `v25.2.1` and npm `11.6.2` installed. `node_modules` was not installed at audit start. |
| **Authoritative Specs** | `Instructions/SRS.md` (v1.0, 1,187 lines), `Instructions/Modules.md` (v1.0, 506 lines), `Instructions/design.md` (613 lines) |
| **Existing Design Assets** | `design/` contains HTML references (`Communication_Inbox.html`, `Reports___Exports.html`, `BriefReady___Chrome_Extension.html`, `BriefReady___Mobile_Companion.html`, `prompt.txt`). `src/assets/images/` contains 8 generated illustrations/thumbnails/avatars. |
| **Environment Config** | `.env.example` defines `GEMINI_API_KEY` and `APP_URL` (placeholder values only; no real secrets found or exposed). |
| **Backend Server** | `server.ts` (140 lines): Express server serving Vite dev middleware / `dist` static files, `GET /api/health`, and `POST /api/ai/analyze` using `@google/genai` (`gemini-helium`). |

## 2. Existing Source Structure

- `src/App.tsx`: Client-side view router switching across 10 views. Defaults to `inbox` (`CommunicationInboxView`).
- `src/types.ts`: Initial TypeScript types for `AppState`, `Project`, `Requirement`, `InboxItem`, `Clarification`, `LedgerTransaction`, `TransactionLog`.
- `src/index.css`: Tailwind v4 theme tokens supporting Light and Dark themes (`html.dark`), semantic colors (`confirmed`, `unclear`, `missing`, `destructive`), plus architectural blueprint background classes.
- `src/context/AppContext.tsx`: Monolithic React state persisted exclusively to `localStorage` (`briefready-state-v1`).
- `src/data/seedData.ts`: Fictional agency seed data (`Northstar Studio`, 3 projects: `FieldOps Dispatch Portal`, `Meridian Billing API`, `Veloce Checkout`).
- `src/utils/exports.ts`: Client-side Markdown, JSON, CSV, HTML-`.doc`, and print-PDF export helpers plus basic import parsing.
- `src/components/`: 12 components (`WorkspaceShell`, `OverviewView`, `ProjectsView`, `CommunicationInboxView`, `ClarificationsView`, `ReportsExportsView`, `ClientPortalView`, `TraceabilityMatrixView`, `DependencyImpactView`, `TransactionsView`, `SettingsView`, `StudioArt`).

## 3. Useful Existing Work Preserved

- Dual-theme design token system (Light & Dark modes) in `src/index.css`.
- Responsive `WorkspaceShell` with slim icon rail, collapsible sidebar, top bar, command palette (`Ctrl+K`), notifications popover, and mobile drawer.
- `framer-motion` reduced-motion configuration (`<MotionConfig reducedMotion="user">`).
- Existing export utilities (to be hardened against HTML injection) and generated imagery in `src/assets/images/`.
- Secondary views (`TraceabilityMatrixView`, `DependencyImpactView`, `ClientPortalView`, `ReportsExportsView`, `CommunicationInboxView`) as foundations for P1/P2/P3 modules.

## 4. Critical Gaps vs. `SRS.md` & `Modules.md`

| Gap ID | Severity | Finding |
|---|---|---|
| **GAP-01** | P0 | **No Guided Welcome / Demo Entry:** App opens directly on `inbox` with no 60-second explanation, no one-click labelled demo ("Crumb & Co Bakery" from SRS §14.5), and no guided workflow stepper. |
| **GAP-02** | P0 | **Missing 4-Class Mandatory Classification:** Existing `SignalStatus` uses `confirmed | unclear | scope_change | missing` instead of SRS §9.1 (`confirmed`, `unclear`, `missing_decision`, `ai_insight`), and lacks separate `reviewState` (`pending | accepted | rejected | superseded`). |
| **GAP-03** | P0 | **No Immutable Source Versions or Evidence Verification (FR-SRC-004, FR-EVD-001):** Requirements store a plain text `source` string with no exact character offsets, no `Client/Team/Unknown` origin, no deterministic quote substring check, and no click-to-highlight evidence viewer. |
| **GAP-04** | P0 | **No Separate Decision Register (FR-DEC-001/002):** Clarifications resolve directly into `confirmed` without a recorded Decision (`Client` vs `Team` authority, approver, rationale, immutability/supersede history). |
| **GAP-05** | P0 | **No Interactive Project Brief Builder (FR-BRF-001–005):** Only static export exists; no editable Draft/Approved brief versions, stale-brief warnings, or strict separation of Confirmed vs Open/Missing sections. |
| **GAP-06** | P0 | **No Backend Persistence, Tenancy, Auth, or Audit API:** Everything runs in `localStorage` with no `organizationId`, no server-side authorization, no cross-tenant isolation, and no append-only audit log API. |
| **GAP-07** | P0 | **AI Governance & Mock Mode Missing:** `server.ts` has no deterministic mock analyzer when `GEMINI_API_KEY` is missing, no schema/quote verification, no prompt-injection hardening, and UI displays uncalibrated `confidence` percentages. |
| **GAP-08** | P0 | **Security Defect (SEC-006):** `src/utils/exports.ts` interpolates untrusted strings (`project.name`, `r.title`, `r.detail`, `c.question`) directly into HTML without escaping in `exportDocxHtml` and `exportPdfPrintBrief`. |
| **GAP-09** | P1 | **Hardcoded Metrics & Rows:** `OverviewView.tsx` (`RICH_PROJECTS`) and `TraceabilityMatrixView.tsx` (`INITIAL_TRACE_ROWS`) render static arrays rather than live project records. |
| **GAP-10** | Info | **Out-of-Scope View:** `TransactionsView.tsx` implements a billing/ledger UI. Invoicing and price quotations are explicitly out of scope per SRS §7 (see `DECISIONS.md` D-005). |

## 5. Remediation Strategy

1. Install dependencies, verify baseline TypeScript/Vite build.
2. Add a clean modular Express + JSON/SQLite-backed backend API (`server/`) with `organizationId` & `projectId` isolation, auth session support (with clearly labelled Demo Mode), immutable source versions, deterministic quote verification, configurable LLM provider adapter (Gemini + honest deterministic mock mode), prompt-injection guardrails, and append-only audit events.
3. Implement typed shared contracts (`src/types/srs.ts` + `src/services/api.ts`) so the UI talks to the backend API cleanly.
4. Build the judge-friendly P0 end-to-end workflow using the existing design tokens and `WorkspaceShell`:
   - **Welcome & One-Click Demo Landing** (with fictional **Crumb & Co Bakery** seed project + persistent `DEMO DATA` banner + skippable guided stepper + reset).
   - **Projects & Overview** (live record counts, stage-aware single primary next action, domain profiles including Custom).
   - **Source Intake** (paste text with origin `Client | Team | Unknown`, upload `.txt`/`.md`, immutable versions, duplicate detection warning).
   - **Requirement Review** (4-class taxonomy, separate `reviewState`, deterministic verified evidence spans with click-to-highlight source viewer, safe re-analysis, manual item creation).
   - **Clarification & Decision Center** (prioritized Blocking/Important/Optional questions, copy client message with zero internal IDs, record answer as proposal, approve/supersede Decisions with `Client` vs `Team` authority).
   - **Project Brief Builder** (assembled from accepted records only, separate Confirmed / Unclear / Missing / Decisions / Assumptions / Exclusions / Risks, inline editing, Draft/Approved versioning, stale-brief warning, escaped Markdown/HTML export).
   - **Developer Handoff** (readiness check with override reason, work items traced to accepted requirements, labelled AI-drafted acceptance criteria).
   - **Scope Baselines & Changes** (immutable baseline snapshot + change proposals + comparison view).
5. Verify with automated tests (unit, security/tenancy, prompt-injection, quote verification, build, type-check) and run an independent QA Judge Evaluation.
