# BriefReady — Technology & Implementation Details

> Exact versions verified from `package.json` and runtime inspection on 31 December 2026.

## 1. Technology Stack

| Layer | Technology | Version / Notes |
|---|---|---|
| **Frontend Framework** | React + React DOM | `^19.0.1` |
| **Language** | TypeScript | `^7.0.2` (`tsc --noEmit`) |
| **Bundler / Dev Server** | Vite + `@vitejs/plugin-react` | `^8.3.0` / `^6.1.1` |
| **Styling** | Tailwind CSS v4 + `@tailwindcss/vite` | `^4.3.3` (Light / Dark / System tokens) |
| **UI Icons & Motion** | `lucide-react` (`^0.546.0`), `framer-motion` (`^15.0.3`) | Respects `prefers-reduced-motion` |
| **Backend Server** | Express (`^4.21.2`) bundled via `esbuild` (`^0.28.0`) | Modular monolith (`server.ts` → `server.js`) |
| **Database** | Built-in Node.js `node:sqlite` (`DatabaseSync`) | Node `v25.2.1` (zero native build dependencies) |
| **AI SDK** | `@google/genai` | `^2.4.0` (server-side only) |
| **Browser Extension** | Chrome Manifest V3 | `/browser-extension` (on-demand extractors) |
| **Testing** | Node built-in `node:test` + `tsx` (`^4.21.0`) | Unit, security, eval gate, and HTTP E2E |

## 2. System Architecture

```
Browser (React 19 SPA / Chrome MV3 Extension)
   │  HTTPS / JSON (no AI secrets or OAuth tokens in client)
   ▼
Express 4 Modular Monolith (server.ts / server/routes/api.ts)
   ├── Auth & RBAC (server/auth.ts — scrypt + DB sessions + 404 tenant isolation)
   ├── Policy & Evidence Engine (server/domain/policy.ts)
   │     ├── Exact substring quote verification (verifyEvidenceSpan)
   │     ├── Four-class policy enforcement (enforceClassificationPolicy)
   │     ├── Prompt-injection pattern detection (detectPromptInjection)
   │     ├── Duplicate & contradiction detection (FR-CDD-001/002)
   │     └── HTML export escaping (escapeHtml)
   ├── AI Provider Adapter (server/ai/provider.ts)
   │     ├── live_gemini (@google/genai) when GEMINI_API_KEY is configured
   │     └── local_rule_based (deterministic, honest fallback + domain checklists)
   └── SQLite Persistence (server/db.ts — data/briefready.sqlite)
```

## 3. Data Processing & Evidence Traceability Workflow
1. Raw client request text is validated (`10–50,000` chars) and scanned for prompt-injection patterns.
2. Domain detection identifies applicable checklists (`E-commerce Systems`, `Mobile Applications`, `AI / Machine Learning Products`, `Cybersecurity Tools`, `Web Applications`).
3. Every candidate Confirmed Requirement must pass deterministic substring verification against the verbatim original text (`verifyEvidenceSpan`). Non-matching quotes or non-client sources are automatically downgraded to `unclear`.
4. Unanswered domain prompts (payment gateway, refund policy, guest checkout, admin capabilities, launch date) are surfaced as **Missing Decisions** — never as confirmed requirements.
5. Output is returned as an editable **Draft Project Brief** with Deliverables, Clarification Questions, and labelled Assumptions, persisted in SQLite (`round2_briefs`).

## 4. Security Controls
- Server-side only secrets (`GEMINI_API_KEY`, future OAuth secrets).
- `scrypt` password hashing with `crypto.timingSafeEqual`.
- Revocable DB-backed sessions and cross-tenant `404` isolation.
- Untrusted `<SOURCE>` XML delimiter framing for LLM prompts; zero tool-calling authority.
- `escapeHtml()` sanitization in HTML-based `.doc` and print-PDF exports.
- Hashed, expiring, revocable tokens for external `/review/:token` links.
- `.gitignore` excludes `node_modules/`, `dist/`, `data/`, and `.env*`.
