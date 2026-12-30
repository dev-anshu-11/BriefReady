# BriefReady — Architecture & Engineering Decisions

This file tracks key decisions, trade-offs, and conflicts identified against `Instructions/SRS.md` and `Instructions/Modules.md`.

## D-001: Preserve Existing TypeScript + Express + Vite Stack (Reconciling OD-01)
- **Context:** `SRS.md` §25.1 provisionally listed FastAPI + PostgreSQL as an option if no repo existed. The repository audit found a working React 19 + TypeScript + Vite 8 + Tailwind v4 + Express (`server.ts`) codebase with existing polished design assets and components.
- **Decision:** Keep the existing React + TypeScript + Vite + Tailwind + Express modular monolith stack rather than introducing a separate Python backend or rebuilding the UI.
- **Trade-off:** Faster integration, single language (`TypeScript`) across frontend/backend/shared contracts, zero extra runtime setup for judges. A future production deployment can swap the storage repository adapter to PostgreSQL without changing the API or UI contracts.

## D-002: Database Engine — Built-in `node:sqlite` (Node 25)
- **Context:** The application needs real persistent relational storage across browser refreshes and server restarts without adding fragile native C++ build dependencies on Windows or requiring Docker/PostgreSQL during hackathon judging.
- **Decision:** Use Node.js v25's built-in `node:sqlite` (`DatabaseSync`) behind a clean repository module (`server/db.ts`), creating a persistent database file (`data/briefready.sqlite`, gitignored).
- **Trade-off:** Real SQLite ACID transactions, foreign keys, and tenant-scoped SQL queries with **zero** extra npm installs. If `node:sqlite` is unavailable in an older Node runtime, the server documents Node ≥22.5 (Node 25 is installed in this environment).

## D-003: Honest AI Provider Abstraction (Live Gemini + Deterministic Fallback)
- **Context:** Automated tests and offline/demo environments cannot depend on a live paid LLM API (`GEMINI_API_KEY`). Per `SRS.md` `FR-DMO-003`, mock output must never be disguised as live AI.
- **Decision:** Implement `server/ai/provider.ts` with three explicit modes:
  1. `live_gemini` — calls `@google/genai` server-side when `GEMINI_API_KEY` is configured and valid.
  2. `precomputed_demo` — returns the curated SRS §14.5 **Crumb & Co Bakery** fixture for the demo source.
  3. `local_rule_based` — when a user submits custom text without `GEMINI_API_KEY`, runs a transparent, deterministic local extraction pass that honestly labels itself `"Local rule-based draft (live AI key not configured)"` and always enforces exact substring evidence checks.
- **Trade-off:** Judges can test *both* the Crumb & Co demo and custom client text immediately without an API key, while remaining 100% honest about what is live AI vs precomputed/local analysis.

## D-004: Authentication & One-Click Judge Demo Isolation
- **Context:** `SRS.md` requires authentication & RBAC (`FR-ACC-001/002`) AND one-click zero-signup demo entry (`FR-DMO-001`).
- **Decision:** Implement real email/password auth (`scryptSync` hashing + DB-backed revocable session tokens) and isolate the one-click judge demo inside its own tenant (`org-demo`, role `lead` for the demo visitor). Real registered workspaces get their own `org-<uuid>` and can never see demo data or other workspaces.
- **Trade-off:** Keeps the 60-second judge journey frictionless while ensuring cross-tenant isolation tests genuinely prove security boundaries.

## D-005: Handling Existing `TransactionsView` (Billing Ledger)
- **Context:** The existing repo includes `TransactionsView.tsx` (invoicing/change-order dollar ledger). `SRS.md` §7 explicitly states invoicing, payments, and price quotations are out of scope.
- **Decision:** Do **not** delete `TransactionsView.tsx` from the repository to preserve prior work, and remove it from primary P0 navigation so judges stay focused on the core requirement-clarification workflow. Document it as deferred/out-of-scope legacy UI.

## D-006: HTML Escaping for Export Security (SEC-006)
- **Context:** `src/utils/exports.ts` interpolated raw user/AI strings into HTML strings for `.doc` and print-PDF export, risking XSS.
- **Decision:** Add a strict `escapeHtml()` helper and sanitize all interpolated fields before building HTML documents.

## D-007: Team-Only Decision Approval Label (OD-07)
- **Context:** `SRS.md` OD-07 asks whether a team-only decision can confirm a requirement.
- **Decision:** Yes — with explicit `authority: 'team'` displayed everywhere as `"Approved by team — not yet confirmed by client"`, distinct from `authority: 'client'` (`"Confirmed by client"`).

## D-008: Strict Four-Class Taxonomy & Review State Separation
- **Context:** Existing `types.ts` conflated `scope_change` with classification and lacked a separate review workflow.
- **Decision:** Implement the SRS §9.1 four-class taxonomy (`confirmed`, `unclear`, `missing_decision`, `ai_insight`) strictly separated from `reviewState` (`pending`, `accepted`, `rejected`, `superseded`). Scope changes live in `ChangeProposal` against an immutable `ScopeBaseline`.

## D-009: Core Workflow Navigation Isolation & Push-to-Project Bridge
- **Context:** Exposing 12 top-level sidebar items alongside `Brief Analyzer` confused first-time judges and disconnected the quick analyzer from the seeded multi-project workspace.
- **Decision:** Keep **Core Workflow** (`Brief Analyzer`) expanded at the top, group the remaining 11 demo/platform views inside a collapsed-by-default **Sample Workspace** drawer, streamline the onboarding tour to 4 steps inside `Brief Analyzer`, and add a **Push to Project** action that transfers analyzed requirements and questions into `AppContext`.

## D-010: 9-Domain Intelligence & Full 4-Class Output in `BriefAnalyzerView`
- **Context:** `BriefAnalyzerView` previously omitted `Proposed AI Insights`, `Contradictions`, `Duplicates`, `Exclusions`, and `injectionWarnings`, and `DOMAIN_CHECKLISTS` only covered 5 domains.
- **Decision:** Wire `ai_insight`, `findContradictionPairs`, `findDuplicatePairs`, `extractRequestFacets`, `exclusions`, and `injectionWarnings` into `POST /api/brief/analyze` and render every section editable with section copy and `.md`/`.json` downloads. Expand domain detection and checklists to 9 domains and support `GEMINI_MODEL` env override with a 25s timeout.

## D-011: Keep Public Round 2 Demo Endpoints Honest While Hardening Authenticated Routes
- **Context:** Judges must open BriefReady and use `Brief Analyzer` without creating an account, while multi-tenant routes must remain strictly isolated.
- **Decision:** Keep `/api/brief/analyze`, `/api/brief/saved`, and `/api/notifications` accessible for the public demo experience, add strict schema/size validation on `PUT /api/brief/saved` and `POST /api/brief/analyze`, enforce `organization_id` ownership verification on `POST /api/extension/import` when `projectId` is supplied, add HTTP security headers, and enable SQLite `PRAGMA busy_timeout = 5000;`.
