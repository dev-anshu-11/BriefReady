# BriefReady — Architecture Overview

> **Pattern:** Modular Monolith (React 19 + TypeScript SPA + Express 4 REST API + SQLite Persistence)  
> **Guiding Principle:** Simplest robust architecture matching the existing repository and `SRS.md` requirements.

## 1. System Architecture

```mermaid
flowchart TB
  subgraph Client["Frontend (React 19 + TypeScript + Vite + Tailwind v4)"]
    UI["Views & Design System\n(WorkspaceShell, Light/Dark Tokens)"]
    Ctx["BriefReady Context\n(Auth, Active Org/Project, Demo Banner, Stepper)"]
    API["Typed Service Client\n(src/services/briefApi.ts)"]
    UI --> Ctx --> API
  end

  subgraph Server["Backend (Express 4 Modular Monolith — server/)"]
    Auth["Session & RBAC Middleware\n(server/auth.ts)"]
    Routes["REST API Routes\n(server/routes/*.ts)"]
    Domain["Domain Services\n(Evidence Verifier, Classification Policy,\nBrief Assembler, Scope Diff, Audit Writer)"]
    AI["LLM Provider Adapter\n(server/ai/provider.ts)\nGemini | Deterministic Mock"]
    DB["Persistence Layer\n(server/db.ts — node:sqlite / JSON fallback)"]

    Auth --> Routes
    Routes --> Domain
    Routes --> AI
    Domain --> DB
  end

  API -->|"HTTPS JSON + Session Token\n(no secrets in browser)"| Auth
```

## 2. Core Modules & File Ownership

| Layer | Path | Responsibility |
|---|---|---|
| **Shared Types** | `src/types/domain.ts` | Canonical SRS entities (`Organization`, `User`, `Project`, `Source`, `SourceVersion`, `EvidenceSpan`, `RequirementItem`, `ClarificationQuestion`, `Decision`, `BriefVersion`, `ScopeBaseline`, `ChangeProposal`, `HandoffPackage`, `Assumption`, `Exclusion`, `AuditEvent`, `ReviewProposal`). |
| **Database** | `server/db.ts` | Persistent store using `node:sqlite` (zero native dependencies on Node 25) with atomic writes and schema initialization, or clean relational tables scoped by `organization_id` and `project_id`. |
| **Auth & Tenancy** | `server/auth.ts` | Password hashing (`node:crypto` `scryptSync` + `timingSafeEqual`), expiring revocable sessions stored in DB, RBAC permission matrix (SRS §6), deny-by-default tenant isolation (cross-tenant IDs return `404`). Clearly isolated `demo` workspace mode for judges. |
| **Evidence & Policy Engine** | `server/domain/policy.ts` | Deterministic Unicode substring verification for `EvidenceSpan` offsets (`FR-EVD-001`), four-class classification enforcement (`FR-REQ-002`), safe re-analysis merge rules (`FR-REQ-006`), prompt-injection sanitization checks (`SEC-007`), scope baseline diffing (`FR-SCP-002/003`), duplicate/contradiction heuristics (`FR-CDD-001/002`). |
| **LLM Provider Adapter** | `server/ai/provider.ts` | Abstract provider interface supporting: (1) Live Gemini (`@google/genai`) when `GEMINI_API_KEY` is configured, and (2) Honest Deterministic Analysis (`mode: 'precomputed_demo' | 'rule_based_local'`) when live AI is not configured — never disguised as live AI (`FR-DMO-003`). |
| **Seed Fixtures** | `server/seed.ts` | Fictional **Crumb & Co Bakery** demo scenario (exact SRS §14.5 source text and 9 expected items) isolated in the `org-demo` workspace. |
| **REST Routes** | `server/routes/api.ts` | Scoped endpoints for auth, workspace/projects, sources, analysis, items & evidence, clarifications, decisions, briefs, baselines & changes, assumptions/exclusions, handoff, traceability, memory, audit log, and demo reset. |
| **Frontend API Client** | `src/services/briefApi.ts` | Typed fetch wrapper handling auth session headers, structured API errors, and demo mode bootstrapping. |
| **Frontend Workspace** | `src/components/mvp/*` | Clean, judge-friendly views integrated into `WorkspaceShell` covering the full core workflow plus scope governance. |

## 3. Non-Negotiable Invariants Enforced in Code

1. **Tenant Isolation (`SEC-001`, `SEC-002`):** Every database query filters by `organization_id` derived from the verified server session — never trusting a client-supplied `organizationId`. Accessing another tenant's resource returns `404 Not Found`.
2. **Evidence Verification (`FR-EVD-001`, `AIG-001`):** Quotes are verified against the exact `SourceVersion.content` substring. Any failed quote is discarded and the item is automatically prevented from being classified as `confirmed`.
3. **Human Approval Gate (`FR-RVM-001`, `AIG-003`, `AIG-004`):** AI-created items always enter with `reviewState = 'pending'`. Automated endpoints can never approve decisions, briefs, or baselines.
4. **Strict Separation of Classes (`FR-REQ-002`):** `missing_decision` and `ai_insight` are never rendered or exported in the Confirmed Requirements section.
5. **Immutable Approved Versions (`FR-DEC-002`, `FR-BRF-003`, `FR-SCP-001`):** Approved decisions, briefs, and scope baselines are frozen with a SHA-256 content hash. Subsequent changes create a new draft version or supersede record.
6. **Untrusted Input Boundary (`SEC-006`, `SEC-007`):** Source text is wrapped in explicit data delimiters and stripped of tool-calling authority; rendered HTML exports escape all untrusted fields.
7. **Append-Only Audit Log (`FR-AUD-001`):** Every state mutation writes an `AuditEvent` record. No update or delete route exists for audit events.

## 4. API Surface Summary

- `GET /api/health` — server health, DB status, AI mode (`live_gemini` vs `mock_local`).
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `POST /api/demo/session` — creates/returns an isolated demo session with **Crumb & Co Bakery** (no sign-up required).
- `POST /api/demo/reset` — resets the demo workspace to the exact SRS §14.5 seed state within 2 seconds.
- `GET/POST /api/projects`, `GET/PATCH /api/projects/:id`, `POST /api/projects/:id/archive`, `POST /api/projects/:id/restore`
- `GET/POST /api/projects/:id/sources` (paste text & safe `.txt`/`.md` upload)
- `POST /api/projects/:id/analyze` (safe re-analysis, creates `pending` items only)
- `GET/POST /api/projects/:id/items`, `PATCH /api/projects/:id/items/:itemId`, `POST /api/projects/:id/items/:itemId/review`
- `GET/POST /api/projects/:id/questions`, `PATCH /api/projects/:id/questions/:qId`, `POST /api/projects/:id/questions/:qId/answer`
- `GET/POST /api/projects/:id/decisions`, `POST /api/projects/:id/decisions/:dId/approve`, `POST /api/projects/:id/decisions/:dId/supersede`
- `GET /api/projects/:id/brief`, `POST /api/projects/:id/brief/generate`, `PATCH /api/projects/:id/brief`, `POST /api/projects/:id/brief/approve`
- `GET/POST /api/projects/:id/assumptions`, `GET/POST /api/projects/:id/exclusions`
- `GET/POST /api/projects/:id/baselines`, `POST /api/projects/:id/changes/detect`, `POST /api/projects/:id/changes/:cId/review`
- `GET/POST /api/projects/:id/handoff`
- `GET /api/projects/:id/traceability`
- `GET /api/projects/:id/analysis` (feasibility, risks, dependency links & cycles, complexity ranges)
- `GET/POST /api/memory` (project-private & org-shared retrieval with redaction preview)
## 5. Product Excellence Hardening (31 December 2026)

- **Default Core Workflow (`src/components/BriefAnalyzerView.tsx`):** Surfaces all 4 taxonomy classes (`Confirmed Requirements`, `Unclear Wording`, `Missing Decisions`, `Proposed AI Insights`), scoping facets (domains, roles, integrations, platforms, security notes), `Contradictions`, `Possible Duplicates`, `injectionWarnings`, editable `Assumptions` & `Exclusions`, dirty/saved/error state tracking, section copy, `.md`/`.json` file downloads, and `Push to Project` bridge into `AppContext`.
- **9-Domain Intelligence Engine (`server/ai/provider.ts` & `server/routes/api.ts`):** `detectDomainsFromText` and `DOMAIN_CHECKLISTS` cover E-commerce Systems, Web Applications, Mobile Applications, SaaS Products, APIs and Backend Systems, AI/ML Products, Cybersecurity Tools, Data Engineering, and Desktop Applications without forcing `Web Applications` when another domain matches exclusively. `DOMAIN_INSIGHTS` proposes unconfirmed `ai_insight` suggestions strictly separated from `confirmed` items.
- **Provider Configurability & Timeout:** Live Gemini calls respect `process.env.GEMINI_MODEL` (default `gemini-helium`) and enforce a 25s timeout per attempt. Without `GEMINI_API_KEY`, the server runs transparently in `local_rule_based` mode with exact UTF-16 quote verification.
- **API & Persistence Hardening:**
  - `server.ts` & `api/index.ts`: disable `x-powered-by`; set `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.
  - `server/db.ts`: `PRAGMA busy_timeout = 5000;` alongside WAL mode and foreign keys.
  - `PUT /api/brief/saved`: validates object shape, required strings, and 500 KB max payload size.
  - `POST /api/brief/analyze`: enforces string input type, 10–50,000 char bounds, deduplicates clarification questions, and returns contradictions/duplicates/facets/insights/exclusions.
  - `POST /api/extension/import`: verifies supplied `projectId` belongs to `req.user.organizationId` (`404` otherwise).
  - `WorkspaceShell.tsx`: separates **Core Workflow** (`Brief Analyzer`) from collapsible **Sample Workspace (Demo Data)**, wires the Notifications Bell drawer to `GET /api/notifications` & `POST /api/notifications/read-all`, and lists `Brief Analyzer` and `Integrations & Alerts` in `Cmd/Ctrl+K`.
  - Demo profile updated to **Aarav Mehta** (`AM`, `aarav@northstar.dev`) with bundled ES-imported portrait (`src/assets/images/avatar_aarav_mehta.jpg`).
