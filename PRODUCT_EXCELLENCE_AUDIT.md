# BriefReady — Product Excellence Audit

> **Audit Date:** 31 December 2026  
> **Scope:** Full-stack code inspection (React 19 + TypeScript + Vite 8 + Express 4 + `node:sqlite`), API route security audit, AI provider & policy engine review, UI/UX evaluation as a first-time developer and hackathon judge, and test/evaluation baseline.  
> **Status Scale:** `Fully working` | `Partially working` | `UI only` | `Broken` | `Planned` | `Not tested`

---

## 1. Honest Capability Matrix

| Capability | Status | Evidence / Location | Notes |
|---|---|---|---|
| **Brief Analyzer (Paste → Analyze → Edit → Save → Copy)** | Partially working → **Upgrading to Full** | `src/components/BriefAnalyzerView.tsx`, `POST /api/brief/analyze`, `GET/PUT /api/brief/saved` | Core flow works end-to-end, but omits `Proposed AI Insights`, `Contradictions`, `Duplicates`, `Exclusions`, `Prompt-Injection Warnings`, unsaved/saved dirty state, and Markdown/JSON file export. |
| **Evidence Verification & Policy Engine** | Fully working | `server/domain/policy.ts` (`verifyEvidenceSpan`, `enforceClassificationPolicy`) | Exact UTF-16 substring matching verified by unit tests & eval gate (`0` unverified quotes). |
| **Domain-Specific Requirement Intelligence** | Partially working | `server/ai/provider.ts` (`DOMAIN_CHECKLISTS`), `server/routes/api.ts` (`detectDomainsFromText`) | Covers 5 domains; missing SaaS Products, APIs & Backend Systems, Data Engineering, and Desktop Applications. `detectDomainsFromText` forces `Web Applications` even on pure CLI/Desktop/Data requests. |
| **Contradiction & Duplicate Detection** | Partially working | `server/domain/policy.ts` (`findDuplicatePairs`, `findContradictionPairs`) | Implemented and tested in backend, used in project workspace, **not wired into** `POST /api/brief/analyze` / `BriefAnalyzerView`. |
| **Live Gemini AI Adapter** | Partially working | `server/ai/provider.ts` | Calls `@google/genai` `interactions.create` with hardcoded `gemini-helium` model, no `GEMINI_MODEL` env override, and no explicit timeout. Not tested live here (`GEMINI_API_KEY` not configured in environment). |
| **Deterministic Local Fallback Engine** | Fully working | `server/ai/provider.ts` (`runLocalRuleBasedAnalysis`) | Honestly labelled; fixed mixed-clause bug earlier so single-sentence & casual prompts extract confirmed requirements. |
| **Multi-Project Authenticated MVP Backend** | Fully working | `server/routes/api.ts` (`/api/auth/*`, `/api/projects/*`, `/api/review/:token*`, `/api/memory*`) | Enforces `requireAuth`, RBAC `requirePermission`, and `organization_id` tenant scoping; verified by `tests/core.test.ts`. |
| **Client Review Portal (`/review/:token`)** | Fully working | `src/components/mvp/ClientReviewPortalPage.tsx`, `GET/POST /api/review/:token*` | Token-hashed expiring/revocable share links; client feedback stored as `client`-origin source. |
| **Push Brief → Workspace Bridge** | Fully working | `AppContext.tsx` (`pushBriefToWorkspace`), `BriefAnalyzerView.tsx` | Creates a workspace project with extracted requirements & clarifications from an analyzed brief. |
| **Simplified Navigation & 4-Step Tour** | Fully working | `WorkspaceShell.tsx`, `OnboardingTour.tsx` | Separates **Core Workflow** (`Brief Analyzer`) from **Sample Workspace (Demo Data)**; tour stays on core workflow. |
| **Communication Inbox & AI Composer** | Partially working | `CommunicationInboxView.tsx`, `AiCommsComposer.tsx`, `/api/comms/*` | Real SQLite draft storage and tone/type drafting; Demo Outbox only (no live email sending). |
| **Integrations & Notifications** | Partially working | `IntegrationsNotificationsView.tsx`, `WorkspaceShell.tsx`, `/api/notifications*` | Bell drawer reads SQLite `/api/notifications`; live Gmail/Outlook OAuth requires external credentials. |
| **Chrome Companion Extension (`/browser-extension`)** | Partially working | `browser-extension/*`, `POST /api/extension/import` | Manifest V3 extension + backend deduplicated import route; live Chrome UI loading requires manual browser testing; `projectId` ownership check missing on backend. |
| **Transactions / Billing Ledger** | UI only (Out of Scope) | `src/components/TransactionsView.tsx` | Legacy seeded demo screen; invoicing/pricing is explicitly out of scope per SRS §7. |
| **README & Submission Docs Consistency** | Partially working | `README.md`, `ARCHITECTURE.md`, `IMPLEMENTATION_STATUS.md` | `README.md` still references the old 10-step tour and omits `Push to Project`; several root docs reflect older December 29 state. |

---

## 2. Ranked Findings (By Real Product Impact)

### P0 — Critical (Fix Immediately)
1. **Core Brief Analyzer hides 4th class (`Proposed AI Insights`), `Contradictions`, `Duplicates`, `Exclusions`, and `Prompt-Injection Warnings`:**
   - The UI & README promise a 4-class taxonomy and prompt-injection safety, yet `POST /api/brief/analyze` discards `ai_insight` items, never runs `findContradictionPairs` / `findDuplicatePairs`, and `BriefAnalyzerView.tsx` drops `injectionWarnings` completely.
2. **Unsaved / Save Failed State Missing in `BriefAnalyzerView`:**
   - Users editing extracted items have zero visual indicator distinguishing **Unsaved changes**, **Saved**, and **Save failed**. A user could close the tab assuming edits auto-saved.
3. **Weak Input Validation on `PUT /api/brief/saved` & Missing Cross-Tenant Check on `POST /api/extension/import`:**
   - `PUT /api/brief/saved` stores arbitrary unvalidated objects.
   - `POST /api/extension/import` accepts an arbitrary `projectId` without verifying it belongs to `req.user.organizationId`.
4. **No HTTP Security Headers & No SQLite Busy Timeout:**
   - `server.ts` and `api/index.ts` omit `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and `Referrer-Policy`.
   - `server/db.ts` omits `PRAGMA busy_timeout = 5000;`.

### P1 — High Value (Implement Next)
5. **Domain Intelligence Gaps (4 Missing Domains + Over-Broad Fallback Domain):**
   - Add domain checklists and detection for **SaaS Products**, **APIs & Backend Systems**, **Data Engineering**, and **Desktop Applications** (9 domains total). Only fall back to `Web Applications` when no other domain matched.
6. **Richer Extraction Metadata, Trust Chips & Export Actions:**
   - Surface requirement `type` badges (`functional`, `non_functional`, `constraint`, `business_rule`, `data`, `integration`), explicit trust chips (`Client quote verified`, `AI proposed — review`, `Edited by human`), `Copy` buttons on every section, **Download `.md`**, **Download `.json`**, and **Exclusions** editing.
7. **Multiple One-Click Sample Requests:**
   - Provide 3 realistic clearly labelled samples (`E-Commerce`, `SaaS Platform`, `Mobile App`) so judges can test domain-adapted missing decisions and tailored questions in seconds.
8. **AI Provider Model Configurability & Timeout Safety:**
   - Support `process.env.GEMINI_MODEL` override and clear error messaging on provider timeout/rate-limit without ever fabricating live AI results.
9. **Expanded Adversarial Eval & Test Suite:**
   - Add automated tests for contradictions, duplicates, SaaS/API/Data/Desktop domains, prompt-injection surfacing, brief payload validation, cross-tenant extension import rejection, long/short/repeated/contradictory inputs, and security headers.

### P2 — Future / Configuration-Gated (Do Not Block Release)
10. Live Gmail/Outlook OAuth callbacks and Google Cloud Pub/Sub / Microsoft Graph webhooks (require external credentials and verified redirect URIs).
11. Durable multi-instance PostgreSQL database adapter for Vercel deployments (currently `/tmp/briefready.sqlite` is ephemeral per serverless warm container).
12. Frontend code-splitting (`dist/assets/index-*.js` is currently ~704 kB minified / ~193 kB gzipped due to Framer Motion + secondary sample workspace views bundled eagerly).

---

## 3. Execution Order

1. Upgrade `server/domain/policy.ts`, `server/ai/provider.ts`, `server/db.ts`, `server.ts`, `api/index.ts`, and `server/routes/api.ts` (AI intelligence, 9 domains, contradictions/duplicates/roles/insights, validation, security headers, busy timeout, extension tenant check).
2. Upgrade `src/components/BriefAnalyzerView.tsx` (full 4-class taxonomy + `Proposed AI Insights`, `Contradictions`, `Duplicates`, `Injection Warnings`, `Exclusions`, requirement type & trust badges, dirty/saved state, `.md`/`.json` downloads, section copy buttons, 3 sample presets).
3. Expand `server/ai/evalSet.ts` and `tests/core.test.ts` with adversarial domain & security coverage, then run `npm run lint`, `npm test`, `npm run eval`, `npm run build`, and live HTTP API/security verification.
4. Synchronize `README.md`, `ARCHITECTURE.md`, `IMPLEMENTATION_STATUS.md`, `TESTING_REPORT.md`, `DECISIONS.md`, and `FINAL_RELEASE_REPORT.md` to match the verified code exactly.
