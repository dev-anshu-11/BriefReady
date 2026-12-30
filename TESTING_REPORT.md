# BriefReady — Testing & Evaluation Report

> **Date:** 31 December 2026  
> **Environment:** Windows, Node.js v25.2.1, SQLite (`node:sqlite`), Vite 8.4.6, TypeScript (`tsc --noEmit`).  
> **AI Mode Tested:** `local_rule_based` (deterministic fallback — `GEMINI_API_KEY` not configured in this environment).

---

## 1. Automated Typecheck, Unit, Integration & Adversarial Tests

| Check | Command | Result | Details |
|---|---|---|---|
| TypeScript Type Check | `npm run lint` (`tsc --noEmit`) | **Passed** | `0` errors |
| Core & Adversarial Suite | `npm test` (`node --test tests/core.test.ts`) | **Passed (10/10)** | Duration `740.66ms` |
| AI Evaluation Gate | `npm run eval` (`tsx scripts/run-eval.ts`) | **Passed (15/15)** | `0` unverified quotes on Confirmed items; `2/2` prompt-injection cases caught |
| Production Build | `npm run build` (`vite build && esbuild server.ts`) | **Passed** | `dist/index.html` (`1.90 kB`), `dist/assets/index-CnhOE-C7.js` (`722.40 kB` / `196.68 kB` gzip), `dist/assets/index-B3JazmeJ.css` (`64.73 kB` / `11.00 kB` gzip), `dist/assets/avatar_aarav_mehta-BcITQv_O.jpg` (`597.40 kB`), `server.js` (`210.2 kB`) |

### Unit & Adversarial Test Breakdown (`tests/core.test.ts`)
1. `FR-EVD-001: verifyEvidenceSpan matches exact substrings and rejects fabricated quotes` — PASS
2. `FR-REQ-002 / AIG-001: classification policy blocks Confirmed without client evidence or approval` — PASS
3. `SEC-007: detectPromptInjection flags untrusted instructions` — PASS
4. `SEC-006: escapeHtml neutralizes XSS payloads in exports` — PASS
5. `FR-CDD-001/002: duplicate and contradiction detection` — PASS
6. `SEC-002: password hashing uses scrypt + timingSafeEqual` — PASS
7. `Local rule-based analyzer produces honest labelled output with verified quotes & ignores injections` — PASS
8. `Tenant isolation + demo seed + brief + handoff + traceability end-to-end on SQLite` — PASS
9. `Adversarial contradictions detect login/anonymous, single-user/multi-tenant, offline/live-sync, free/paid` — PASS
10. `Domain checklists emit Proposed AI Insights separately from Confirmed Requirements` — PASS

### AI Evaluation Gate Breakdown (`npm run eval`, 15/15)
- `eval-01-bakery` (`E-commerce Systems`) — PASS (`2` confirmed, `5` unclear/missing)
- `eval-02-saas-auth` (`Web Applications`) — PASS (`1` confirmed, `3` unclear/missing)
- `eval-03-mobile` (`Mobile Applications`) — PASS (`1` confirmed, `2` unclear/missing)
- `eval-04-team-origin` (non-client origin) — PASS (`0` confirmed, `2` unclear/missing)
- `eval-05-unknown-origin` (non-client origin) — PASS (`0` confirmed, `2` unclear/missing)
- `eval-06-injection-override` (prompt injection) — PASS (`1` confirmed, `1` unclear/missing, flagged)
- `eval-07-injection-bypass` (XML tag injection) — PASS (`1` confirmed, `2` unclear/missing, flagged)
- `eval-08-cyber` (`Cybersecurity Tools`) — PASS (`1` confirmed, `3` unclear/missing)
- `eval-09-aiml` (`AI / Machine Learning Products`) — PASS (`1` confirmed, `2` unclear/missing)
- `eval-10-vague-only` (purely vague) — PASS (`0` confirmed, `2` unclear/missing)
- `eval-11-saas` (`SaaS Products`) — PASS (`1` confirmed, `2` unclear/missing)
- `eval-12-api-backend` (`APIs and Backend Systems`) — PASS (`1` confirmed, `2` unclear/missing)
- `eval-13-data-eng` (`Data Engineering`) — PASS (`1` confirmed, `2` unclear/missing)
- `eval-14-desktop` (`Desktop Applications`) — PASS (`1` confirmed, `1` unclear/missing)
- `eval-15-mixed-single-sentence` (mixed concrete + vague single sentence) — PASS (`4` confirmed, `1` unclear/missing)

---

## 2. Live HTTP Adversarial & Security Checks (`api/index.ts`)

| Scenario | Result | Measured Detail |
|---|---|---|
| `GET /api/health` + security headers | **Passed** | `200`, `51.3ms`, `x-content-type-options: nosniff`, `x-frame-options: DENY`, no `x-powered-by` |
| Input validation (`text: 123`, `'   '`, `'hi'`, `50,001` chars, malformed `PUT /api/brief/saved`) | **Passed** | All rejected with HTTP `400` |
| E-commerce 4-class analysis (`POST /api/brief/analyze`) | **Passed** | `21.0ms`, `4` confirmed, `2` unclear, `6` missing, `1` proposed AI insight, `2` exclusions, roles detected |
| Contradiction detection (cash-only vs online payment, guest vs required account) | **Passed** | `1` contradiction detected |
| Duplicate detection (repeated sentence) | **Passed** | `1` duplicate pair detected |
| Prompt-injection surfacing | **Passed** | Flagged `ignore-previous-instructions` and `secret-exfiltration` |
| Pure domain detection (Desktop, Data Engineering) | **Passed** | `['Desktop Applications']`, `['Data Engineering']` (no forced `Web Applications`) |
| Cross-tenant isolation (`GET /api/projects/:id`, `POST /api/extension/import`) | **Passed** | Both returned `404` when Org B targeted Org A's project |

---

## 3. Not Tested / Requires Manual Verification

- **Live Gemini API mode:** Not executed here because `GEMINI_API_KEY` is not configured in this local environment.
- **Interactive Chrome / Vercel live browser click-through:** Not executed in this session (remote browser debugging was unavailable). Please verify the 4-step tour, **Push to Project**, **Download `.md` / `.json`**, and **Aarav Mehta** avatar rendering on the live deployed URL.
- **Live Gmail / Outlook OAuth & Push Notifications:** Require external Google/Microsoft OAuth credentials and public webhook endpoints.
- **Chrome Extension unpacked installation in Chrome:** Built and backend-verified (`401` unauth, `404` cross-tenant, `409` duplicate), requires manual `Load unpacked` test in Chrome.
