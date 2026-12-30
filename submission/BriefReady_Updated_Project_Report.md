# BriefReady — Updated Project Report (Round 2)

> **Clarity Before Commitment.**  
> AI-Powered Requirement Clarification & Project Scoping Platform for Software Developers.

---

## 1. Executive Summary
BriefReady turns vague, unstructured client project requests into structured, evidence-backed, editable **Draft Project Briefs**. Every confirmed requirement links to a verbatim client quote, while vague wording and unmade choices are surfaced separately so software teams never commit to guesswork.

## 2. Problem Statement & Understanding
Client requests routinely arrive as informal emails, chat messages, or short paragraphs mixing hard needs, subjective wishes ("fast and modern"), and silent gaps (no payment provider, refund policy, or launch date). Developers fill those gaps with unspoken assumptions, causing rework, missed deadlines, and scope disputes.

## 3. Target Users
- **Freelance & independent developers** scoping engagements directly from email/chat.
- **Software agencies & project managers** needing repeatable scoping, traceability, and client sign-off.
- **Engineering leads** receiving actionable, developer-ready briefs.

## 4. Proposed Solution & Core Workflow
**Paste Client Request → Analyze Request → Review 4 Classifications → Edit Deliverables & Questions → Save Brief → Copy Final Output**

The Round 2 build opens directly on the **Brief Analyzer** (`BriefAnalyzerView.tsx`) with zero login friction and a one-click sample clothing e-commerce request.

## 5. AI Requirement Classification & Evidence Traceability
1. **Confirmed Requirement:** Explicitly stated by the client — **enforced in code** to match a verbatim quote from the original request.
2. **Unclear Wording:** Mentioned, but ambiguous or incomplete (e.g., *"fast and modern"*, *"as soon as possible"*).
3. **Missing Decision:** Important unstated choice (e.g., payment gateway, refund policy, admin panel scope, target launch date) — **never presented as a requirement**.
4. **Proposed AI Insight:** Optional suggestion requiring human review.

## 6. Deliverables, Clarifications, Editing & Copy
- **Deliverables Checklist:** Check/uncheck, edit, add, remove, and copy formatted Markdown checkboxes.
- **Client Clarification Questions:** Plain-language questions generated from unclear wording and missing decisions; editable and copyable without internal IDs.
- **Assumptions:** Clearly labelled *To Be Verified* and never mixed into confirmed scope.
- **Copy Actions:** Individual requirement copy, deliverables copy, questions copy, and complete Markdown brief copy (with Clipboard API + `execCommand` fallback).

## 7. System Architecture & Technology Stack
- **Frontend:** React 19, TypeScript 7, Vite 8, Tailwind CSS v4 (Light / Dark / System theme), Lucide React, Framer Motion.
- **Backend:** Express 4 modular monolith (`server.ts` → `server.js`) with typed REST routes.
- **Database:** Built-in Node.js `node:sqlite` (`DatabaseSync`) — zero native dependencies.
- **AI Adapter:** `@google/genai` (live Gemini when `GEMINI_API_KEY` is configured) with an honest deterministic `local_rule_based` fallback and domain checklists.
- **Companion Extension:** Chrome Manifest V3 in `/browser-extension` for on-demand Gmail/Outlook Quick Capture.

## 8. Security & Privacy Controls
- Server-side only secrets (`GEMINI_API_KEY`, future OAuth secrets).
- `scrypt` password hashing with `crypto.timingSafeEqual` and revocable DB-backed sessions.
- Cross-tenant isolation (`404` on unauthorized tenant access).
- Prompt-injection pattern detection (`SEC-007`) and untrusted `<SOURCE>` delimiter framing.
- HTML escaping (`escapeHtml`) on `.doc` and print-PDF exports (`SEC-006`).
- Expiring, hashed, revocable tokens for external `/review/:token` links.

## 9. Testing & Validation Summary
- `npm run lint` (`tsc --noEmit`): **PASS (0 errors)**
- `npm test` (`node --test tests/core.test.ts`): **PASS (8/8)**
- `npm run eval` (AI Evaluation Gate): **PASS (10/10, 0 unverified quotes, 2/2 prompt injections caught)**
- `npm run build` (Vite + esbuild): **PASS**
- Live 3-request Round 2 E2E test (Clothing E-Commerce, Mobile Delivery App, Security Audit Dashboard): **PASS**
- SQLite save/reload round-trip & empty-input `400` validation: **PASS**

## 10. Current Limitations
- Live Gemini extraction requires adding `GEMINI_API_KEY` to `.env.local` (otherwise runs honestly in deterministic local mode).
- Live Gmail/Outlook OAuth sync and push notifications require external OAuth app registrations and webhook hosting.
- Public cloud deployment and GitHub remote push have not yet been executed from this local machine.

## 11. Round 3 Roadmap (Three Major Improvements)
1. **AI Two-Way Communication Engine (Live Provider Integration):** Connect existing composer & Review Center to real Gmail/Outlook OAuth send/receive pipelines.
2. **BriefReady Browser Companion (Production Chrome Web Store Release):** PKCE auth, selective attachment upload, and real-time notification sync.
3. **Project Memory & Scope Change Intelligence:** PostgreSQL + `pgvector` semantic RAG with strict pre-ranking tenant isolation, baseline diffing, and multilingual evaluation sets.
